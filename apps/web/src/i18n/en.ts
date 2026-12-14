/**
 * English dictionary. The only locale in the prototype (docs/PROTOTYPE.md:
 * "English UI only"); the dictionary is the single source for every
 * user-visible string (AGENTS.md rule 8).
 */
export const en = {
  'app.title': 'Annotool',
  'app.tagline': 'Browser image annotation for computer vision projects',
  'app.statusHeading': 'Server',
  'status.loading': 'Checking server…',
  'status.online': 'online — API {apiVersion} (build {build})',
  'status.offline': 'unreachable — start the server with `pnpm dev` and reload',
} as const;

export type MessageKey = keyof typeof en;
