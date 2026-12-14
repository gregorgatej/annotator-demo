import { defineConfig } from "vitest/config";

// `dist/` (created by `pnpm build`) contains compiled copies of the tests;
// run the TypeScript sources only.
export default defineConfig({
  test: {
    exclude: ["**/node_modules/**", "dist/**"],
  },
});
