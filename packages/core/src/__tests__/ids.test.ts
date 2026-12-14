import { describe, expect, it } from 'vitest';
import { createIdGenerator, defaultIdGenerator, isUuidV7, uuidV7Regex } from '../ids.js';

function bytesOf(pattern: number[]): Uint8Array {
  const b = new Uint8Array(16);
  pattern.forEach((v, i) => {
    b[i] = v;
  });
  return b;
}

describe('createIdGenerator (UUIDv7)', () => {
  it('produces a deterministic id for a fixed clock and random source', () => {
    const gen = createIdGenerator({
      now: () => 1700000000000,
      random: () => bytesOf([]), // 16 zero bytes
    });
    expect(gen.nextId()).toBe('018bcfe5-6800-7000-8000-000000000000');
  });

  it('embeds the unix-ms timestamp in the first 48 bits', () => {
    const ts = 1700000000000;
    const gen = createIdGenerator({
      now: () => ts,
      random: () => bytesOf(Array.from({ length: 10 }, (_, i) => i + 1)),
    });
    const id = gen.nextId();
    const timestampPrefix = id.replace(/-/g, '').slice(0, 12);
    expect(parseInt(timestampPrefix, 16)).toBe(ts);
  });

  it('uses the random source for the non-timestamp bits', () => {
    const gen = createIdGenerator({
      now: () => 1700000000000,
      random: () => bytesOf(Array.from({ length: 16 }, () => 0xab)),
    });
    const id = gen.nextId();
    // (0xab & 0x0f) | 0x70 = 0x7b (version 7), (0xab & 0x3f) | 0x80 = 0xab (variant 10)
    expect(id).toBe('018bcfe5-6800-7bab-abab-abababababab');
  });

  it('produces ids matching the UUIDv7 format (default generator)', () => {
    for (let i = 0; i < 10; i += 1) {
      const id = defaultIdGenerator.nextId();
      expect(id).toMatch(uuidV7Regex);
      expect(isUuidV7(id)).toBe(true);
    }
  });

  it('produces unique ids across calls (random bits)', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i += 1) {
      seen.add(defaultIdGenerator.nextId());
    }
    expect(seen.size).toBe(100);
  });

  it('rejects a random source that is too short', () => {
    const gen = createIdGenerator({ random: () => new Uint8Array(8) });
    expect(() => gen.nextId()).toThrow(/at least 16 bytes/);
  });

  it('rejects invalid clock values (fail closed)', () => {
    const badNow = createIdGenerator({ now: () => Number.NaN });
    expect(() => badNow.nextId()).toThrow(/unix-ms timestamp/);
    const negative = createIdGenerator({ now: () => -1 });
    expect(() => negative.nextId()).toThrow(/unix-ms timestamp/);
  });
});
