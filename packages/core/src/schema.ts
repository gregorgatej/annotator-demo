/**
 * Annotation document schemas (v1) - the single authoritative definition of
 * every data shape that crosses a boundary (AGENTS.md rule 2).
 *
 * Source of the sketch: docs/ARCHITECTURE.md §6.
 * Rejection rules required by WO-001:
 *  - unknown shape kind
 *  - non-finite numbers
 *  - polygon with fewer than 3 points (polyline: fewer than 2)
 *  - circle/ellipse with non-positive radius
 *  - duplicate node IDs in one document
 *  - wrong schemaVersion
 *  - unknown keys anywhere (strict objects, fail closed)
 */
import { z } from 'zod';
import { uuidV7Regex } from './ids.js';

export const uuidV7 = z.string().regex(uuidV7Regex, 'must be a UUIDv7');

const finiteNumber = z.number().finite();

const point = z.tuple([finiteNumber, finiteNumber]);

const baseFields = {
  id: uuidV7,
  name: z.string().min(1, 'name must not be empty'),
  classId: uuidV7.optional(),
  attributes: z.record(z.string(), z.union([z.string(), finiteNumber, z.boolean()])),
  visible: z.boolean(),
  locked: z.boolean(),
} as const;

// ---------------------------------------------------------------------------
// Shapes
// ---------------------------------------------------------------------------

export const RectShapeSchema = z.strictObject({
  kind: z.literal('rect'),
  x: finiteNumber,
  y: finiteNumber,
  w: finiteNumber,
  h: finiteNumber,
  rotation: finiteNumber.optional(),
});

export const CircleShapeSchema = z.strictObject({
  kind: z.literal('circle'),
  cx: finiteNumber,
  cy: finiteNumber,
  r: finiteNumber.positive('radius must be positive'),
});

export const EllipseShapeSchema = z.strictObject({
  kind: z.literal('ellipse'),
  cx: finiteNumber,
  cy: finiteNumber,
  rx: finiteNumber.positive('rx must be positive'),
  ry: finiteNumber.positive('ry must be positive'),
  rotation: finiteNumber.optional(),
});

export const PolygonShapeSchema = z.strictObject({
  kind: z.literal('polygon'),
  points: z.array(point).min(3, 'polygon needs at least 3 points'),
});

export const PolylineShapeSchema = z.strictObject({
  kind: z.literal('polyline'),
  points: z.array(point).min(2, 'polyline needs at least 2 points'),
});

export const PointShapeSchema = z.strictObject({
  kind: z.literal('point'),
  x: finiteNumber,
  y: finiteNumber,
});

export const ShapeSchema = z.discriminatedUnion('kind', [
  RectShapeSchema,
  CircleShapeSchema,
  EllipseShapeSchema,
  PolygonShapeSchema,
  PolylineShapeSchema,
  PointShapeSchema,
]);

// ---------------------------------------------------------------------------
// Label classes
// ---------------------------------------------------------------------------

export const LabelClassSchema = z.strictObject({
  id: uuidV7,
  name: z.string().min(1, 'class name must not be empty'),
  /** 6-digit hex colour, e.g. "#ff8800". */
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'color must be a #rrggbb hex string'),
  /** Single-digit hotkey (domain vocabulary: "digit hotkey"). */
  hotkey: z
    .string()
    .regex(/^[0-9]$/, 'hotkey must be a single digit')
    .optional(),
  /** Ordering within the project class list. */
  ordinal: z.number().int().nonnegative().optional(),
});

// ---------------------------------------------------------------------------
// Node tree (Group | Region)
// ---------------------------------------------------------------------------

export type Shape = z.infer<typeof ShapeSchema>;
export type RectShape = z.infer<typeof RectShapeSchema>;
export type CircleShape = z.infer<typeof CircleShapeSchema>;
export type EllipseShape = z.infer<typeof EllipseShapeSchema>;
export type PolygonShape = z.infer<typeof PolygonShapeSchema>;
export type PolylineShape = z.infer<typeof PolylineShapeSchema>;
export type PointShape = z.infer<typeof PointShapeSchema>;
export type LabelClass = z.infer<typeof LabelClassSchema>;

/** Tree node types per docs/ARCHITECTURE.md §6 (the schemas below enforce them). */
export interface BaseNode {
  id: string;
  name: string;
  classId?: string;
  attributes: Record<string, string | number | boolean>;
  visible: boolean;
  locked: boolean;
}

export interface Group extends BaseNode {
  type: 'group';
  children: Node[];
}

export interface Region extends BaseNode {
  type: 'region';
  shape: Shape;
}

export type Node = Group | Region;

/**
 * Recursive node schemas. The mutual recursion (Group.children -> Node) is
 * broken with `z.lazy`; the callbacks only run at parse time, by which point
 * all module-level constants are initialised.
 */
const NodeSchema: z.ZodType<Node> = z.lazy(() => z.union([GroupSchema, RegionSchema]));

const GroupSchemaInner: z.ZodType<Group> = z.lazy(() =>
  z.strictObject({
    ...baseFields,
    type: z.literal('group'),
    children: z.array(NodeSchema),
  }),
);

const RegionSchemaInner: z.ZodType<Region> = z.lazy(() =>
  z.strictObject({
    ...baseFields,
    type: z.literal('region'),
    shape: ShapeSchema,
  }),
);

export const GroupSchema = GroupSchemaInner;
export const RegionSchema = RegionSchemaInner;
export { NodeSchema };

/**
 * Collects node IDs while walking the tree. Returns id -> first-seen node path
 * (relative to the passed node). Exported for reuse by later tree operations.
 */
export function collectNodeIds(node: Node): Map<string, Array<string | number>> {
  const ids = new Map<string, Array<string | number>>();
  const walk = (n: Node, path: Array<string | number>): void => {
    if (!ids.has(n.id)) {
      ids.set(n.id, [...path]);
    }
    if (n.type === 'group') {
      n.children.forEach((child, index) => walk(child, [...path, 'children', index]));
    }
  };
  walk(node, []);
  return ids;
}

// ---------------------------------------------------------------------------
// Document
// ---------------------------------------------------------------------------

export const CURRENT_SCHEMA_VERSION = 1 as const;

const rawDocumentSchema = z.strictObject({
  schemaVersion: z.literal(CURRENT_SCHEMA_VERSION, {
    message: `unsupported schemaVersion (current: ${CURRENT_SCHEMA_VERSION})`,
  }),
  imageId: uuidV7,
  revision: z.number().int().nonnegative(),
  root: GroupSchema,
});

/**
 * `AnnotationDocumentSchema.parse` rejects documents with duplicate node IDs
 * (WO-001 required behaviour) and any structural deviation above.
 */
export const AnnotationDocumentSchema = rawDocumentSchema.superRefine((doc, ctx) => {
  const seen = new Map<string, Array<string | number>>();
  const walk = (node: Node, path: Array<string | number>): void => {
    if (seen.has(node.id)) {
      // report on the later (duplicate) occurrence
      ctx.addIssue({
        code: 'custom',
        message: `duplicate node id "${node.id}"`,
        path: [...path, 'id'],
      });
    } else {
      seen.set(node.id, [...path]);
    }
    if (node.type === 'group') {
      node.children.forEach((child, index) => walk(child, [...path, 'children', index]));
    }
  };
  walk(doc.root, []);
});

export type AnnotationDocument = z.infer<typeof AnnotationDocumentSchema>;
