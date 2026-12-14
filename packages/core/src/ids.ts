/**
 * ID generation.
 *
 * All document node IDs are client-generated UUIDv7 (see docs/ARCHITECTURE.md §6),
 * so documents can be created offline and IDs stay stable across saves.
 * The generator is injectable so tests can use fixed clocks and random sources
 * (AGENTS.md: deterministic tests).
 */

export interface IdGenerator {
  nextId(): string;
}

/** RFC 9562 UUIDv7: 48-bit unix-ms timestamp, version 7, variant 10, 62 random bits. */
export const uuidV7Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuidV7(value: string): boolean {
  return uuidV7Regex.test(value);
}

/**
 * Minimal typing for the Web Crypto global used below. Declared at module
 * scope so this package stays pure TypeScript (no DOM or Node type libs);
 * every supported runtime (Node >= 20, modern browsers) provides `crypto`.
 */
declare const crypto: {
  getRandomValues<T extends ArrayBufferView>(array: T): T;
};

function defaultRandomSource(): Uint8Array {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytes;
}

export interface IdGeneratorOptions {
  /** Unix time in milliseconds. Injectable for deterministic tests. */
  now?: () => number;
  /** Must return an array of at least 16 bytes. Injectable for deterministic tests. */
  random?: () => Uint8Array;
}

function toHex(bytes: Uint8Array): string {
  let hex = '';
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0');
  }
  return hex;
}

/**
 * Creates a UUIDv7 generator. Without options it uses `Date.now()` and
 * `crypto.getRandomValues` (available in Node >= 20 and all supported browsers).
 */
export function createIdGenerator(options: IdGeneratorOptions = {}): IdGenerator {
  const now = options.now ?? (() => Date.now());
  const random = options.random ?? defaultRandomSource;
  return {
    nextId(): string {
      const bytes = random();
      if (bytes.length < 16) {
        throw new Error('IdGenerator random source must provide at least 16 bytes');
      }
      const timestamp = now();
      if (!Number.isFinite(timestamp) || timestamp < 0 || timestamp > 0xffff_ffff_ffff) {
        throw new Error(
          `IdGenerator clock must return a valid unix-ms timestamp, got ${timestamp}`,
        );
      }
      bytes[0] = Math.floor(timestamp / 2 ** 40) & 0xff;
      bytes[1] = Math.floor(timestamp / 2 ** 32) & 0xff;
      bytes[2] = Math.floor(timestamp / 2 ** 24) & 0xff;
      bytes[3] = Math.floor(timestamp / 2 ** 16) & 0xff;
      bytes[4] = Math.floor(timestamp / 2 ** 8) & 0xff;
      bytes[5] = timestamp & 0xff;
      bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x70; // version 7
      bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80; // variant 10
      const hex = toHex(bytes);
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
    },
  };
}

/** Default generator used when callers do not inject one. */
export const defaultIdGenerator: IdGenerator = createIdGenerator();
