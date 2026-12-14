import { describe, expect, it } from 'vitest';
import {
  AnnotationDocumentSchema,
  CURRENT_SCHEMA_VERSION,
  LabelClassSchema,
  collectNodeIds,
  type Node,
} from '../schema.js';

/** Fixed valid UUIDv7 values (version nibble 7, variant 8). */
const ID_ROOT = '01970000-0000-7000-8000-000000000001';
const ID_A = '01970000-0000-7000-8000-000000000002';
const ID_B = '01970000-0000-7000-8000-000000000003';
const ID_C = '01970000-0000-7000-8000-000000000004';
const ID_D = '01970000-0000-7000-8000-000000000005';
const ID_E = '01970000-0000-7000-8000-000000000006';
const ID_F = '01970000-0000-7000-8000-000000000007';
const ID_CLASS = '01970000-0000-7000-8000-000000000008';

function region(id: string, shape: object, extra: Record<string, unknown> = {}): object {
  return {
    id,
    name: 'region',
    attributes: {},
    visible: true,
    locked: false,
    type: 'region',
    shape,
    ...extra,
  };
}

function docWith(children: object[]): object {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    imageId: ID_ROOT,
    revision: 0,
    root: {
      id: ID_ROOT,
      name: 'root',
      attributes: {},
      visible: true,
      locked: false,
      type: 'group',
      children,
    },
  };
}

/** One valid region per shape kind (WO-001: valid fixtures for every shape). */
const validShapes = [
  region(ID_A, { kind: 'rect', x: 1, y: 2, w: 100, h: 50 }),
  region(ID_B, { kind: 'rect', x: 0, y: 0, w: 10, h: 10, rotation: 0.5 }),
  region(ID_C, { kind: 'circle', cx: 5, cy: 6, r: 20 }),
  region(ID_D, { kind: 'ellipse', cx: 5, cy: 6, rx: 20, ry: 10 }),
  region(ID_E, { kind: 'ellipse', cx: 0, cy: 0, rx: 1, ry: 2, rotation: 1.57 }),
  region('01970000-0000-7000-8000-00000000000a', {
    kind: 'polygon',
    points: [
      [0, 0],
      [10, 0],
      [10, 10],
    ],
  }),
  region('01970000-0000-7000-8000-00000000000b', {
    kind: 'polyline',
    points: [
      [0, 0],
      [1, 1],
    ],
  }),
  region(ID_F, { kind: 'point', x: 42.5, y: -3 }),
];

describe('AnnotationDocumentSchema: valid documents', () => {
  it('accepts a document with one region of every shape kind', () => {
    const doc = AnnotationDocumentSchema.parse(docWith(validShapes));
    expect(doc.root.children).toHaveLength(8);
    expect(doc.root.children.map((c) => (c.type === 'region' ? c.shape.kind : null))).toEqual([
      'rect',
      'rect',
      'circle',
      'ellipse',
      'ellipse',
      'polygon',
      'polyline',
      'point',
    ]);
  });

  it('accepts nested groups, classes and mixed attributes', () => {
    const doc = docWith([
      {
        id: ID_A,
        name: 'outer',
        attributes: { source: 'manual', confidence: 0.9, reviewed: true },
        visible: true,
        locked: false,
        type: 'group',
        children: [
          {
            id: ID_B,
            name: 'inner',
            attributes: {},
            visible: false,
            locked: true,
            classId: ID_CLASS,
            type: 'group',
            children: [region(ID_C, { kind: 'point', x: 1, y: 1 }, { classId: ID_CLASS })],
          },
        ],
      },
    ]);
    expect(AnnotationDocumentSchema.parse(doc)).toBeDefined();
  });
});

describe('AnnotationDocumentSchema: shape rejection rules', () => {
  it('rejects an unknown shape kind', () => {
    expect(() =>
      AnnotationDocumentSchema.parse(docWith([region(ID_A, { kind: 'star', x: 0, y: 0, r: 1 })])),
    ).toThrow();
  });

  it('rejects non-finite numbers in shapes', () => {
    for (const shape of [
      { kind: 'rect', x: Number.NaN, y: 0, w: 1, h: 1 },
      { kind: 'rect', x: 0, y: 0, w: Number.POSITIVE_INFINITY, h: 1 },
      { kind: 'circle', cx: 0, cy: 0, r: Number.NaN },
      { kind: 'point', x: Number.NEGATIVE_INFINITY, y: 0 },
      {
        kind: 'polygon',
        points: [
          [0, 0],
          [1, Number.NaN],
          [2, 3],
        ],
      },
    ]) {
      expect(() => AnnotationDocumentSchema.parse(docWith([region(ID_A, shape)]))).toThrow();
    }
  });

  it('rejects a polygon with fewer than 3 points', () => {
    const twoPoints = {
      kind: 'polygon',
      points: [
        [0, 0],
        [1, 1],
      ],
    };
    const zeroPoints = { kind: 'polygon', points: [] };
    expect(() => AnnotationDocumentSchema.parse(docWith([region(ID_A, twoPoints)]))).toThrow();
    expect(() => AnnotationDocumentSchema.parse(docWith([region(ID_A, zeroPoints)]))).toThrow();
  });

  it('rejects a polyline with fewer than 2 points', () => {
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([region(ID_A, { kind: 'polyline', points: [[0, 0]] })]),
      ),
    ).toThrow();
  });

  it('rejects circle/ellipse with non-positive radii', () => {
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([region(ID_A, { kind: 'circle', cx: 0, cy: 0, r: 0 })]),
      ),
    ).toThrow();
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([region(ID_A, { kind: 'circle', cx: 0, cy: 0, r: -5 })]),
      ),
    ).toThrow();
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([region(ID_A, { kind: 'ellipse', cx: 0, cy: 0, rx: 0, ry: 1 })]),
      ),
    ).toThrow();
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([region(ID_A, { kind: 'ellipse', cx: 0, cy: 0, rx: 1, ry: -1 })]),
      ),
    ).toThrow();
  });
});

describe('AnnotationDocumentSchema: structural rejection rules', () => {
  it('rejects duplicate node IDs in one document (siblings)', () => {
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([
          region(ID_A, { kind: 'point', x: 0, y: 0 }),
          region(ID_A, { kind: 'point', x: 1, y: 1 }),
        ]),
      ),
    ).toThrow(/duplicate node id/);
  });

  it('rejects duplicate node IDs across nesting levels', () => {
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([
          {
            id: ID_A,
            name: 'g',
            attributes: {},
            visible: true,
            locked: false,
            type: 'group',
            children: [region(ID_A, { kind: 'point', x: 0, y: 0 })],
          },
        ]),
      ),
    ).toThrow(/duplicate node id/);
  });

  it('rejects a wrong schemaVersion (0, 2, string)', () => {
    for (const schemaVersion of [0, 2, '1']) {
      expect(() => AnnotationDocumentSchema.parse({ ...docWith([]), schemaVersion })).toThrow();
    }
  });

  it('rejects a Region as document root (root must be a Group)', () => {
    expect(() =>
      AnnotationDocumentSchema.parse({
        schemaVersion: CURRENT_SCHEMA_VERSION,
        imageId: ID_ROOT,
        revision: 0,
        root: region(ID_A, { kind: 'point', x: 0, y: 0 }),
      }),
    ).toThrow();
  });

  it('rejects unknown keys (strict, fail closed)', () => {
    expect(() => AnnotationDocumentSchema.parse({ ...docWith([]), surprise: true })).toThrow();
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([region(ID_A, { kind: 'point', x: 0, y: 0 }, { bogus: 1 })]),
      ),
    ).toThrow();
  });

  it('rejects malformed IDs (non-UUIDv7, UUIDv4 shape)', () => {
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([region('not-a-uuid', { kind: 'point', x: 0, y: 0 })]),
      ),
    ).toThrow();
    // 01...7... looks like v7 but variant nibble 4 is invalid
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([region('01970000-0000-7000-4000-000000000002', { kind: 'point', x: 0, y: 0 })]),
      ),
    ).toThrow();
  });

  it('rejects empty node names and unsupported attribute value types', () => {
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([region(ID_A, { kind: 'point', x: 0, y: 0 }, { name: '' })]),
      ),
    ).toThrow();
    expect(() =>
      AnnotationDocumentSchema.parse(
        docWith([
          region(ID_A, { kind: 'point', x: 0, y: 0 }, { attributes: { nested: { a: 1 } } }),
        ]),
      ),
    ).toThrow();
  });
});

describe('LabelClassSchema', () => {
  const valid = {
    id: ID_CLASS,
    name: 'defect',
    color: '#ff8800',
    hotkey: '3',
    ordinal: 2,
  };

  it('accepts a valid label class', () => {
    expect(LabelClassSchema.parse(valid)).toEqual(valid);
  });

  it('accepts a class without hotkey/ordinal', () => {
    expect(LabelClassSchema.parse({ id: ID_CLASS, name: 'a', color: '#000000' })).toEqual({
      id: ID_CLASS,
      name: 'a',
      color: '#000000',
    });
  });

  it('rejects non-hex colors, letter hotkeys and empty names', () => {
    expect(() => LabelClassSchema.parse({ ...valid, color: 'orange' })).toThrow();
    expect(() => LabelClassSchema.parse({ ...valid, color: '#ff88' })).toThrow();
    expect(() => LabelClassSchema.parse({ ...valid, hotkey: 'A' })).toThrow();
    expect(() => LabelClassSchema.parse({ ...valid, hotkey: '12' })).toThrow();
    expect(() => LabelClassSchema.parse({ ...valid, name: '' })).toThrow();
  });
});

describe('collectNodeIds', () => {
  it('records first-seen paths for a nested tree', () => {
    const tree: Node = {
      id: ID_A,
      name: 'g',
      attributes: {},
      visible: true,
      locked: false,
      type: 'group',
      children: [
        {
          id: ID_B,
          name: 'g2',
          attributes: {},
          visible: true,
          locked: false,
          type: 'group',
          children: [
            {
              id: ID_C,
              name: 'r',
              attributes: {},
              visible: true,
              locked: false,
              type: 'region',
              shape: { kind: 'point', x: 0, y: 0 },
            },
          ],
        },
      ],
    };
    const ids = collectNodeIds(tree);
    expect(ids.get(ID_A)).toEqual([]);
    expect(ids.get(ID_B)).toEqual(['children', 0]);
    expect(ids.get(ID_C)).toEqual(['children', 0, 'children', 0]);
  });
});
