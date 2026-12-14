/**
 * Message keys used by application code. The i18n test (i18n.test.ts) fails if
 * any of these keys is missing from the active dictionary, so a new key cannot
 * silently go untranslatable (WO-001: "a test that fails on missing keys").
 */
import type { MessageKey } from './en.js';

export const MSG = {
  appTitle: 'app.title',
  appTagline: 'app.tagline',
  appStatusHeading: 'app.statusHeading',
  statusLoading: 'status.loading',
  statusOnline: 'status.online',
  statusOffline: 'status.offline',
} as const satisfies Record<string, MessageKey>;
