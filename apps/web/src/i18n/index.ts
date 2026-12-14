/**
 * Minimal i18n helper (AGENTS.md rule 8: all user-visible strings go through
 * t()). Fail closed: a missing translation is a loud error, never a silent
 * key leak into the UI.
 */
import { en, type MessageKey } from './en.js';

const dictionaries = { en } as const;
export type Locale = keyof typeof dictionaries;

let locale: Locale = 'en';

export function setLocale(next: Locale): void {
  locale = next;
}

export function getLocale(): Locale {
  return locale;
}

export class MissingTranslationError extends Error {
  constructor(readonly key: string) {
    super(`Missing translation for key "${key}" in locale "${locale}"`);
    this.name = 'MissingTranslationError';
  }
}

export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  const template: unknown = dictionaries[locale][key];
  if (typeof template !== 'string' || template.length === 0) {
    throw new MissingTranslationError(key);
  }
  return Object.entries(vars ?? {}).reduce(
    (text, [name, value]) => text.split(`{${name}}`).join(String(value)),
    template,
  );
}
