# WO-001b: land CI and align repo with constitution

You are the execution agent for the repository `annotool` (GitHub: gregorgatej/annotator-demo).
You run inside a disposable, hardened VM with no production secrets. The remote
repository is the project truth.

Read first, wherever they currently are in the tree (they are in
`annotool-oap-docs/annotool/` right now): `AGENTS.md`, `docs/HANDOFF.md`,
`docs/PROTOTYPE.md`, `docs/ARCHITECTURE.md`. Follow `AGENTS.md`. This task is a small
housekeeping work order, "WO-001b: land CI and align repo with constitution".
Save this work order text as `docs/work-orders/WO-001b-housekeeping.md` in your PR.

## Preflight (do this before anything else and report the results)
- `gh auth status`: confirm the token has the `workflow` scope. The human has just
  refreshed it. If the scope is missing, stop and report BLOCKED; do not try other
  credentials or workarounds.
- `git pull` main; run `pnpm install && pnpm typecheck && pnpm lint && pnpm test &&
  pnpm build` and report the results before changing anything.
- Note: branch protection on `main` is NOT enabled yet and you must not change it or any
  other repository setting. The human will enable it after CI has run once on this PR.
  Until then, merging is a human decision based on your report and the CI result.

## Current verified state (verify, report differences)
WO-001 is merged; no CI workflow on main; the constitution and docs sit under
`annotool-oap-docs/annotool/` instead of the repo root; `README.md` and your
executor-written files live at the repo root; three stray files `test-file.txt`,
`test-push.txt`, `test.txt` exist on main.

## Goal
The repository tree matches the constitution (`AGENTS.md`, `CLAUDE.md`, `docs/` at the
repo root, so Codex and Claude Code load the constitution automatically), CI runs on
pull requests, and the handoff reflects reality.

## Scope
1. CI: take your prepared commit `7a2463b` (ci.yml: pnpm install, typecheck, lint, test,
   build on pull requests, Node 24, pnpm 12.29.0) into this branch. Also trigger it on
   push to `main`, so the first run on main exists after merge. If the push is
   rejected, stop and report BLOCKED with the exact error; do not work around it.
2. Layout: move `annotool-oap-docs/annotool/*` to the repository root with `git mv`
   (`AGENTS.md`, `CLAUDE.md`, `docs/` including `docs/work-orders`, `docs/templates`,
   `docs/adr`). PATH MOVE ONLY: do not change the content of `AGENTS.md`, `CLAUDE.md`,
   `PRODUCT_SPEC.md`, `ARCHITECTURE.md`, `PROTOTYPE.md` or any existing work order (the
   normal content protection stays; I authorise only the move). Resolve conflicts, if
   any, without losing either side (root `README.md` stays yours); report every
   conflict and decision. Remove the then-empty `annotool-oap-docs` directory. Do not
   commit the zip or any `*:Zone.Identifier` files; add `*:Zone.Identifier` to
   `.gitignore`.
3. Fix `README.md` references so every path it mentions exists.
4. `docs/HANDOFF.md`: update "Current truth", "Implemented" (WO-001: scaffold, core
   schemas, server health/version, web shell + i18n helper; CI as configured by this
   PR) and "Next recommended task" (set branch protection with required CI check by the
   human, then WO-002). `docs/ROADMAP.md`: set WO-001 to merged, add a WO-001b row as
   in-review. Keep all other content as is.
5. Delete `test-file.txt`, `test-push.txt`, `test.txt`.

## Non-goals
No code changes in `packages/` or `apps/`, no dependency changes, no WO-002 work, no
Node/pnpm version changes, no repository settings changes, no branch protection.

## Acceptance
After the move `pnpm install && pnpm typecheck && pnpm lint && pnpm test && pnpm build`
still pass; every relative path referenced in `AGENTS.md`, `CLAUDE.md` and `README.md`
exists; the CI workflow ran on THIS pull request and is green (look at the actual run
with `gh pr checks` / `gh run view` and quote the result; do not assume);
`git diff --stat` shows the docs as renames with no content changes except `README.md`,
`HANDOFF.md`, `ROADMAP.md`, `.gitignore` and the new files.

## Workflow
Branch `wo-001b-housekeeping` from current `main`. Conventional Commits. Push and open a
PR. Do NOT merge. Do NOT push to main. A skipped test is not a passing test; never
invent a PR URL or a CI result.

## Final report
Use `docs/templates/AGENT_REPORT.md` (read it from
`annotool-oap-docs/annotool/docs/templates/` before moving). Include the preflight
results, the exact CI run result with its URL, and the `git diff --stat` summary.
