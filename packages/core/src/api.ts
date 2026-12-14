/**
 * API response schemas (docs/ARCHITECTURE.md §5.1). Every body that crosses
 * the API boundary is defined here in core and validated on both sides
 * (AGENTS.md rule 2).
 */
import { z } from 'zod';

export const API_VERSION = 'v1' as const;

export const ApiVersionResponseSchema = z.strictObject({
  apiVersion: z.literal(API_VERSION),
  /** Build identifier (e.g. git SHA or "dev"). */
  build: z.string().min(1),
});
export type ApiVersionResponse = z.infer<typeof ApiVersionResponseSchema>;

export const HealthzResponseSchema = z.strictObject({
  status: z.literal('ok'),
  apiVersion: z.literal(API_VERSION),
  build: z.string().min(1),
});
export type HealthzResponse = z.infer<typeof HealthzResponseSchema>;
