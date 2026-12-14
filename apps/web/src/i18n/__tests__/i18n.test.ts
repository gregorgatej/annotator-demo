import { describe, expect, it } from 'vitest';
import { en, type MessageKey } from '../en.js';
import { MSG } from '../keys.js';
import { MissingTranslationError, getLocale, t } from '../index.js';

describe('t()', () => {
  it('resolves a known key', () => {
    expect(t('app.title')).toBe('Annotool');
  });

  it('interpolates variables', () => {
    expect(t('status.online', { apiVersion: 'v1', build: 'abc123' })).toBe(
      'online — API v1 (build abc123)',
    );
  });

  it('throws MissingTranslationError on a key that is not in the dictionary', () => {
    expect(() => t('does.not.exist' as MessageKey)).toThrow(MissingTranslationError);
    expect(() => t('does.not.exist' as MessageKey)).toThrow(/does\.not\.exist/);
  });

  it('reports the active locale', () => {
    expect(getLocale()).toBe('en');
  });
});

describe('missing-key guard (WO-001: a test that fails on missing keys)', () => {
  it('every key used by application code exists in the English dictionary', () => {
    const usedKeys = Object.values(MSG);
    expect(usedKeys.length).toBeGreaterThan(0);
    for (const key of usedKeys) {
      const value = en[key];
      expect(typeof value, `key "${key}" must exist in the English dictionary`).toBe('string');
      expect((value ?? '').length, `key "${key}" must not be empty`).toBeGreaterThan(0);
    }
  });
});
