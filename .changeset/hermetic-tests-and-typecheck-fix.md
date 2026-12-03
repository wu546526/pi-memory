---
"@chendpoc/pi-memory": patch
---

Fix typecheck failure and make the test suite hermetic.

- `pi-extension.ts`: narrow `before_agent_start` to events carrying `prompt` — upstream pi made the event a union (`BeforeAgentStartUserEvent | BeforeAgentStartCustomEvent`) and the old `{ prompt?: unknown }` signature no longer accepts it, breaking `npm run typecheck` (#1).
- New `test/setup-env-isolation.ts` vitest setup strips host `PI_MEMORY_*` env vars: three tests (scheduler ×2, status ×1) failed on machines running pi-memory with real runtime config in the shell (skip-scheduler-sync, embedder, embed-dim leak) — they now test library defaults (#2).
- `reindexFingerprint.test.ts` pins `PI_MEMORY_MIN_RELEVANCE=0`: it asserts data availability after a fingerprint skip, not retrieval quality, and only passed before because the host leaked an ollama embedder.
- `sidecar.test.ts` no longer requires pnpm (uses local `npx --no-install tsc`) and its `afterAll` tolerates a failed `beforeAll`; the suite now actually runs on npm installs.
- `.changeset/config.json` changelog repo corrected to `wu546526/pi-memory`.
