/**
 * Server configuration from environment variables with defaults.
 * Fail closed: invalid values throw instead of silently degrading.
 */

export interface AppConfig {
  port: number;
  host: string;
  logLevel: string;
  /** Build identifier reported by /api/v1/version (e.g. git SHA). */
  build: string;
}

type Env = Record<string, string | undefined>;

function parsePort(value: string | undefined, fallback: number): number {
  if (value === undefined || value === '') {
    return fallback;
  }
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT "${value}" (expected an integer between 1 and 65535)`);
  }
  return port;
}

const LOG_LEVELS = ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'] as const;

export function loadConfig(env: Env = process.env): AppConfig {
  const logLevel = env.LOG_LEVEL ?? 'info';
  if (!LOG_LEVELS.includes(logLevel as (typeof LOG_LEVELS)[number])) {
    throw new Error(`Invalid LOG_LEVEL "${logLevel}" (one of: ${LOG_LEVELS.join(', ')})`);
  }
  return {
    port: parsePort(env.PORT, 3000),
    host: env.HOST ?? '127.0.0.1',
    logLevel,
    build: env.APP_BUILD ?? 'dev',
  };
}
