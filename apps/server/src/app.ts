/**
 * Fastify application factory (docs/ARCHITECTURE.md §5.1).
 * Stateless; response bodies are validated against schemas from @annotool/core.
 */
import Fastify, { type FastifyInstance } from 'fastify';
import {
  API_VERSION,
  ApiVersionResponseSchema,
  HealthzResponseSchema,
  type ApiVersionResponse,
  type HealthzResponse,
} from '@annotool/core';
import type { AppConfig } from './config.js';

export function buildApp(config: AppConfig): FastifyInstance {
  const app = Fastify({
    logger: config.logLevel === 'silent' ? false : { level: config.logLevel },
  });

  app.get('/healthz', async (): Promise<HealthzResponse> => {
    return HealthzResponseSchema.parse({
      status: 'ok',
      apiVersion: API_VERSION,
      build: config.build,
    });
  });

  app.get('/api/v1/version', async (): Promise<ApiVersionResponse> => {
    return ApiVersionResponseSchema.parse({
      apiVersion: API_VERSION,
      build: config.build,
    });
  });

  return app;
}
