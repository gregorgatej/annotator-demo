/**
 * Document lifecycle helpers: parsing, deterministic serialization, empty
 * document creation and schema-version migration.
 *
 * Invariants (WO-001 required behaviour):
 *  - parse -> serialize -> parse round-trips to an equal value
 *  - serialization key order is deterministic (sorted object keys)
 *  - ID generation is injectable (deterministic tests)
 *  - unknown schema versions fail closed with a clear error
 */
import {
  AnnotationDocumentSchema,
  CURRENT_SCHEMA_VERSION,
  type AnnotationDocument,
} from './schema.js';
import { defaultIdGenerator, type IdGenerator } from './ids.js';

/** Thrown when the input string is not valid JSON. */
export class DocumentParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DocumentParseError';
  }
}

/** Thrown when a document carries a schemaVersion this code does not support. */
export class UnsupportedSchemaVersionError extends Error {
  constructor(readonly version: unknown) {
    super(
      `Unsupported annotation document schemaVersion: ${JSON.stringify(version)} ` +
        `(supported: ${CURRENT_SCHEMA_VERSION})`,
    );
    this.name = 'UnsupportedSchemaVersionError';
  }
}

/**
 * Migration registry: `migrations[version]` upgrades a document at that
 * version to the next older version. v1 is the current version, so the
 * registry is intentionally empty (no-op path for v1).
 *
 * Future example: `migrations[2] = (docV2) => docV1` and then parse v1.
 */
const migrations: Record<number, (doc: unknown) => unknown> = {};

/**
 * Walks a raw document down to the current schema version. Fails closed on
 * unknown, missing or non-numeric versions.
 */
export function migrateDocument(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new UnsupportedSchemaVersionError(raw);
  }
  let doc: unknown = raw;
  let version: unknown = (raw as { schemaVersion?: unknown }).schemaVersion;
  // Guard against a migration cycle: at most a handful of versions can exist.
  for (let steps = 0; steps < 16; steps += 1) {
    if (version === CURRENT_SCHEMA_VERSION) {
      return doc;
    }
    if (typeof version !== 'number') {
      throw new UnsupportedSchemaVersionError((raw as { schemaVersion?: unknown }).schemaVersion);
    }
    const migrate = migrations[version];
    if (migrate === undefined) {
      throw new UnsupportedSchemaVersionError((raw as { schemaVersion?: unknown }).schemaVersion);
    }
    doc = migrate(doc);
    version = (doc as { schemaVersion?: unknown }).schemaVersion;
  }
  throw new UnsupportedSchemaVersionError((raw as { schemaVersion?: unknown }).schemaVersion);
}

/** Parses a JSON string into a validated `AnnotationDocument`. */
export function parseDocument(json: string): AnnotationDocument {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch (error) {
    throw new DocumentParseError(
      `Invalid annotation document JSON: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  return AnnotationDocumentSchema.parse(migrateDocument(raw));
}

function sortedValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortedValue);
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    const out: Record<string, unknown> = {};
    for (const [key, val] of entries) {
      out[key] = sortedValue(val);
    }
    return out;
  }
  return value;
}

/**
 * Serializes with deterministic key order: object keys are sorted
 * (recursively), arrays keep their order (z-order). The output of
 * `serializeDocument(parseDocument(s))` is stable across runs and platforms.
 */
export function serializeDocument(doc: AnnotationDocument): string {
  return JSON.stringify(sortedValue(doc));
}

export interface CreateEmptyDocumentOptions {
  /** Injectable ID source (AGENTS.md: deterministic tests). */
  idGenerator?: IdGenerator;
}

/**
 * Creates an empty v1 document for `imageId`: a single empty root group,
 * revision 0. The result is schema-validated before being returned.
 */
export function createEmptyDocument(
  imageId: string,
  options: CreateEmptyDocumentOptions = {},
): AnnotationDocument {
  const idGenerator = options.idGenerator ?? defaultIdGenerator;
  const doc = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    imageId,
    revision: 0,
    root: {
      id: idGenerator.nextId(),
      name: 'root',
      attributes: {},
      visible: true,
      locked: false,
      type: 'group',
      children: [],
    },
  } satisfies AnnotationDocument;
  return AnnotationDocumentSchema.parse(doc);
}
