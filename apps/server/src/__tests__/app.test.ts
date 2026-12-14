import { describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';
import type { AppConfig } from '../config.js';

const config: AppConfig = {
  port: 3000,
  host: '127.0.0.1',
  logLevel: 'silent',
  build: 'test-build',
};

describe('GET /healthz', () => {
  it('responds 200 with the healthz response shape', async () => {
    const app = buildApp(config);
    try {
      const res = await app.inject({ method: 'GET', url: '/healthz' });
      expect(res.statusCode).toBe(200);
      expect(res.json()).toEqual({
        status: 'ok',
        apiVersion: 'v1',
        build: 'test-build',
      });
    } finally {
      await app.close();
    }
  });
});

describe('GET /api/v1/version', () => {
  it('responds 200 with apiVersion and build', async () => {
    const app = buildApp(config);
    try {
      const res = await app.inject({ method: 'GET', url: '/api/v1/version' });
      expect(res.statusCode).toBe(200);
      expect(res.json()).toEqual({ apiVersion: 'v1', build: 'test-build' });
    } finally {
      await app.close();
    }
  });

  it('reports a custom APP_BUILD value', async () => {
    const app = buildApp({ ...config, build: 'abc123' });
    try {
      const res = await app.inject({ method: 'GET', url: '/api/v1/version' });
      expect(res.json()).toEqual({ apiVersion: 'v1', build: 'abc123' });
    } finally {
      await app.close();
    }
  });
});

describe('unknown routes', () => {
  it('responds 404', async () => {
    const app = buildApp(config);
    try {
      const res = await app.inject({ method: 'GET', url: '/api/v1/nope' });
      expect(res.statusCode).toBe(404);
    } finally {
      await app.close();
    }
  });
});
