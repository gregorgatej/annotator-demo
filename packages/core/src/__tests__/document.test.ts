import { describe, expect, it } from 'vitest';
import {
  DocumentParseError,
  UnsupportedSchemaVersionError,
  createEmptyDocument,
  migrateDocument,
  parseDocument,
  serializeDocument,
} from '../document.js';
import type { AnnotationDocument } from '../schema.js';
import { isUuidV7, type IdGenerator } from '../ids.js';

const ID_1 = '01970000-0000-7000-8000-000000000001';
const ID_2 = '01970000-0000-7000-8000-000000000002';
const ID_3 = '01970000-0000-7000-8000-000000000003';
const ID_4 = '01970000-0000-7000-8000-000000000004';
const ID_5 = '01970000-0000-7000-8000-000000000005';

function fakeIdGenerator(prefix: string): IdGenerator {
  let n = 0;
  return {
    nextId(): string {
      n += 1;
      return `01970000-0000-7000-8000-${prefix}${String(n).padStart(4, '0')}`;
    },
  };
}

/** A nested document exercising groups, regions, classes and attributes. */
function richDocument(): AnnotationDocument {
  return {
    schemaVersion: 1,
    imageId: ID_1,
    revision: 3,
    root: {
      id: ID_2,
      name: 'root',
      attributes: { source: 'unit-test' },
      visible: true,
      locked: false,
      type: 'group',
      children: [
        {
          id: ID_3,
          name: 'group-a',
          classId: ID_5,
          attributes: {},
          visible: true,
          locked: false,
          type: 'group',
          children: [
            {
              id: ID_4,
              name: 'rect-1',
              attributes: { confidence: 0.99, reviewed: true, note: 'ok' },
              visible: true,
              locked: true,
              type: 'region',
              shape: { kind: 'rect', x: 1.5, y: 2.25, w: 100, h: 50 },
            },
          ],
        },
        {
          id: ID_5,
          name: 'poly-1',
          attributes: {},
          visible: false,
          locked: false,
          type: 'region',
          shape: {
            kind: 'polygon',
            points: [
              [0, 0],
              [10, 0],
              [10, 10],
              [0, 10],
            ],
          },
        },
      ],
    },
  };
}

describe('createEmptyDocument', () => {
  it('creates a valid v1 document with an empty root group at revision 0', () => {
    const doc = createEmptyDocument(ID_1);
    expect(doc.schemaVersion).toBe(1);
    expect(doc.imageId).toBe(ID_1);
    expect(doc.revision).toBe(0);
    expect(doc.root.type).toBe('group');
    expect(doc.root.name).toBe('root');
    expect(doc.root.children).toEqual([]);
    expect(doc.root.visible).toBe(true);
    expect(doc.root.locked).toBe(false);
    expect(doc.root.attributes).toEqual({});
    expect(isUuidV7(doc.root.id)).toBe(true);
  });

  it('uses the injected IdGenerator', () => {
    const gen = fakeIdGenerator('deadbeef');
    const doc = createEmptyDocument(ID_1, { idGenerator: gen });
    expect(doc.root.id).toBe('01970000-0000-7000-8000-deadbeef0001');
  });

  it('generates a different root id per call (default generator)', () => {
    const a = createEmptyDocument(ID_1);
    const b = createEmptyDocument(ID_1);
    expect(a.root.id).not.toBe(b.root.id);
  });
});

describe('parseDocument / serializeDocument round trip', () => {
  it('round-trips parse -> serialize -> parse to an equal value', () => {
    const original = richDocument();
    const once = serializeDocument(original);
    const reparsed = parseDocument(once);
    expect(reparsed).toEqual(original);
    expect(serializeDocument(reparsed)).toBe(once);
  });

  it('serializes with deterministic (sorted) key order at every level', () => {
    const original = richDocument();
    const json = serializeDocument(original);
    const parsed = JSON.parse(json) as Record<string, unknown>;
    // top-level keys are sorted: imageId < revision < root < schemaVersion
    expect(json.startsWith('{"imageId":')).toBe(true);
    expect(Object.keys(parsed)).toEqual(['imageId', 'revision', 'root', 'schemaVersion']);
    // node keys are sorted too: attributes < children < id < locked < name < type < visible
    const root = parsed.root as Record<string, unknown>;
    expect(Object.keys(root)).toEqual([
      'attributes',
      'children',
      'id',
      'locked',
      'name',
      'type',
      'visible',
    ]);
    // arrays (z-order) keep their order
    const children = (root.children as Array<Record<string, unknown>>).map((c) => c.name);
    expect(children).toEqual(['group-a', 'poly-1']);
  });

  it('produces the same string for the same content regardless of key insertion order', () => {
    const shape = { kind: 'point' as const, x: 1, y: 2 };
    const docA: AnnotationDocument = {
      schemaVersion: 1,
      imageId: ID_1,
      revision: 0,
      root: {
        id: ID_2,
        name: 'root',
        attributes: {},
        visible: true,
        locked: false,
        type: 'group',
        children: [
          {
            id: ID_3,
            name: 'r',
            attributes: {},
            visible: true,
            locked: false,
            type: 'region',
            shape,
          },
        ],
      },
    };
    // identical content, object keys inserted in reversed order at every level
    const docB = JSON.parse(
      JSON.stringify({
        root: {
          children: [
            {
              shape,
              type: 'region',
              locked: false,
              visible: true,
              attributes: {},
              name: 'r',
              id: ID_3,
            },
          ],
          type: 'group',
          locked: false,
          visible: true,
          attributes: {},
          name: 'root',
          id: ID_2,
        },
        revision: 0,
        imageId: ID_1,
        schemaVersion: 1,
      }),
    ) as unknown as AnnotationDocument;
    expect(serializeDocument(docA)).toBe(serializeDocument(docB));
  });

  it('parseDocument rejects invalid JSON with DocumentParseError', () => {
    expect(() => parseDocument('{not json')).toThrow(DocumentParseError);
  });
});

describe('migrateDocument (schemaVersion hook)', () => {
  it('passes v1 documents through unchanged (no-op for v1)', () => {
    const raw = { schemaVersion: 1, imageId: ID_1, revision: 0, root: null as unknown };
    expect(migrateDocument(raw)).toBe(raw);
  });

  it('fails closed on unknown, missing or non-object versions', () => {
    expect(() =>
      migrateDocument({ schemaVersion: 2, imageId: ID_1, revision: 0, root: null }),
    ).toThrow(UnsupportedSchemaVersionError);
    expect(() => migrateDocument({ imageId: ID_1, revision: 0, root: null })).toThrow(
      UnsupportedSchemaVersionError,
    );
    expect(() => migrateDocument('nope')).toThrow(UnsupportedSchemaVersionError);
    expect(() => migrateDocument(null)).toThrow(UnsupportedSchemaVersionError);
    expect(() => migrateDocument([1, 2, 3])).toThrow(UnsupportedSchemaVersionError);
  });
});
