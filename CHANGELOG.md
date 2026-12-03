# @chendpoc/pi-memory

## 0.3.4

### Patch Changes

- [`b31866d`](https://github.com/wu546526/pi-memory/commit/b31866d7961d85dbf806e2ae5e32ef09193af9cf) - Timestamp `error()` log lines and reject dead shutdown-queue rows at enqueue time.

  `cli/log.ts` `error()` now prefixes each line with a local `YYYY-MM-DD HH:MM:SS` timestamp, so `maintenance.err.log` can be windowed by log-scrapers instead of being matched cumulatively (historical errors were permanently counted and re-triggered false-positive alerts on every cooldown reset — see the 2026-12-04 drain-shutdown-queue observation case).

  `enqueueShutdownMetadata` now skips entries with an empty/blank `sessionFile`: the drain reader already filtered them, but rows were still appended, accumulating dead lines that can never be processed (365 found on 2026-12-04).

- [`1e89df9`](https://github.com/wu546526/pi-memory/commit/1e89df9c7e0a2caefe7118b863e6a561b8690f52) - Fix typecheck failure and make the test suite hermetic.

  - `pi-extension.ts`: narrow `before_agent_start` to events carrying `prompt` — upstream pi made the event a union (`BeforeAgentStartUserEvent | BeforeAgentStartCustomEvent`) and the old `{ prompt?: unknown }` signature no longer accepts it, breaking `npm run typecheck` (#1).
  - New `test/setup-env-isolation.ts` vitest setup strips host `PI_MEMORY_*` env vars: three tests (scheduler ×2, status ×1) failed on machines running pi-memory with real runtime config in the shell (skip-scheduler-sync, embedder, embed-dim leak) — they now test library defaults (#2).
  - `reindexFingerprint.test.ts` pins `PI_MEMORY_MIN_RELEVANCE=0`: it asserts data availability after a fingerprint skip, not retrieval quality, and only passed before because the host leaked an ollama embedder.
  - `sidecar.test.ts` no longer requires pnpm (uses local `npx --no-install tsc`) and its `afterAll` tolerates a failed `beforeAll`; the suite now actually runs on npm installs.
  - `.changeset/config.json` changelog repo corrected to `wu546526/pi-memory`.

- [`50c2656`](https://github.com/wu546526/pi-memory/commit/50c265675b48c4810de533ad145514efc15e0977) - Skip re-embedding unchanged memory files on reindex, and stop blocking session startup on the initial reindex.

  Sidecar `reindex` now computes a content fingerprint (sha256 over sorted chunk ids + contents + embedder identity) and short-circuits when it matches the last full reindex, returning `skipped: "fingerprint_match"` instead of re-embedding every chunk. The first `runNow()` in `bootstrapSidecar` is fire-and-forget so `session_start` no longer waits on a full re-embed; preflight already falls back to MEMORY.md while the index rebuilds.

  Measured with a 128-chunk memory file and the ollama `bge-m3` embedder: repeated reindex calls went from ~7.3-7.8s each to ~2ms, and session startup cost attributable to pi-memory dropped by roughly 7s per attach / new chat.

## 0.3.3

### Patch Changes

- Fix: skip episodic fallback result when it duplicates sessionMemoryCap — when the sidecar is unavailable, the episodic fallback injected a second copy of MEMORY.md alongside the cap (~15K chars duplicated in one request).
- Consolidation merge prompt gains a superseded-semantics rule: stale tails in older entries get rewritten when a newer entry states the outcome (e.g. "pending" → done). [user]-authored lines remain untouchable.

## 0.3.2

### Patch Changes

- Fix CI tests for warmSidecar query timeout options and launchd scheduler sync on Linux.
- Extend the public roadmap through 0.7 (observability/TUI at 0.6, cloud sync at 0.7).
- Add a public launch kit doc and link it from the README.
- Ship `doc/ROADMAP.md`, `doc/ROADMAP-zh.md`, and `doc/LAUNCH-KIT.md` in the npm tarball; add discovery keywords.

## 0.3.1

### Patch Changes

- Colocate maintenance logs under `<PI_MEMORY_AGENT_DIR>/logs/` instead of `~/.pi/logs`; create `logs/` during workspace init.
- Auto-sync macOS launchd maintenance job (`com.pi.memory.maintenance`) on postinstall, `pi-memory init`, and Pi `session_start`; remove legacy labels (e.g. `dev.pi.memory-consolidate`).
- Add `pi-memory scheduler sync` and best-effort launchd bootstrap retry when the plist is unchanged but the job is not loaded.
- Add `PI_MEMORY_SKIP_SCHEDULER_SYNC` to disable automatic scheduler install/update.
- Ship scheduler template files and `doc/README-zh.md` in the npm tarball.

## 0.3.0

### Minor Changes

- Redact secrets and tokens before Ground Truth writes (Path A via `prepareEntryForWrite`).
- Refactor extension lifecycle around `MemoryRuntime`; slim `MemoryStore` with `writePath`, `ingestEntries`, and consolidate decoupling.
- Extract shared `status/` module for CLI and `/memory-status` TUI widget.
- Split sidecar vec internals (`schema`, `chunkQuery`, `chunkReindex`, `embeddingCodec`) and `spawnLock`.

### Patch Changes

- Honour turn `AbortSignal` in sidecar IPC so cancelled Preflight queries do not wait for sidecar timeout.
- Return actual write counts from `appendMany` so shutdown drain stats and reindex triggers stay accurate.
- Replace `lodash` with `es-toolkit`.

## 0.2.4

### Breaking Changes

- Narrow the `@chendpoc/pi-memory` main export (`index.ts`): drop barrel re-exports of `constants/*`, `utils/*`, and sidecar IPC helpers. Public surface is now workspace bootstrap, agent-dir resolution, `MemoryStore` / `createMemoryStore`, maintenance jobs (`runConsolidateJob`, `runDrainShutdownQueueJob`), LLM adapter, and a small set of domain path/section constants.

### Patch Changes

- Add `pi.image` gallery metadata for the [Pi package catalog](https://pi.dev/packages/@chendpoc/pi-memory) preview.

## 0.2.3

### Patch Changes

- Ship compiled extension only: `pi.extensions` → `./dist/pi-extension.js`; drop `src/**/*.ts` from npm tarball.
- Add `tsconfig.dist.json` (no source maps / declaration maps) for publish builds; `prepare` skips rebuild when `dist/` is present.
- Remove `assets/pi-memory-logo.png`, `doc/`, and `UBIQUITOUS_LANGUAGE.md` from npm `files` (README logo uses GitHub raw URL).

## 0.2.2

### Patch Changes

- Document that `pi-memory init` runs automatically via postinstall and first session; manual init is optional.
- Add package logo asset and polish README/README-zh (branding, `pi install npm:` path, runtime choices).

## 0.2.1

### Patch Changes

- Preflight latency: split `forceEpisodic` / `forceIntent`, on-demand QueryIntent (default 0 retries), sidecar warm start, and per-session intent LRU cache.
- Add `PI_MEMORY_INTENT_RETRIES`, `PI_MEMORY_WARM_SIDECAR`, and `PI_MEMORY_INTENT_CACHE` env toggles.
- Skip episodic Preflight when MEMORY is empty; debug logs include `intent_skipped` and `intent_cache_hit`.
- Rewrite README with positioning, before/after agent behavior, competitor comparison, and roadmap; add `doc/README-zh.md`, `doc/ROADMAP.md`, and `doc/ROADMAP-zh.md`.

## 0.2.0

### Minor Changes

- Rewrite episodic memory around **MEMORY.md ground truth**, a **UDS JSONL sidecar** (`memory.vec.sqlite`), and **Preflight** injection before each user turn.
- Add **`pi-memory init`**, **`pi-memory status`**, **`/memory-status`**, and **`/remember`** for workspace bootstrap and diagnostics.
- Add **`pi-memory maintenance --cron`** to run consolidate then **drain the shutdown queue** (`.memory_shutdown_queue.jsonl`) in one scheduler window; templates updated for cron / launchd / schtasks.
- Split long Memory Entry bodies into vector **chunks** (default `PI_MEMORY_CHUNK_MAX_CHARS=512`).
- Tune vector retrieval defaults: **top-3**, **MMR λ=0.8**, **min relevance 0.4**; override via `PI_MEMORY_TOP_K`, `PI_MEMORY_MMR_LAMBDA`, `PI_MEMORY_MIN_RELEVANCE`.
- Refactor Preflight to a shared **800ms budget** (`PI_MEMORY_PREFLIGHT_BUDGET_MS`) split between QueryIntent and sidecar query.
- Detect embedding model changes and **rebuild the vector index**; LRU **query cache** invalidated on reindex.
- Subagent sessions: **Memory Cap only** (skip episodic Preflight); compact delta ingest on shutdown metadata queue.

### Patch Changes

- Fix `/memory-status` embedder comparison to use the same factory as the sidecar (`hash/dev`, 768d).
- Move `@earendil-works/pi-tui` to devDependencies in the lockfile.
- Require **Node.js >=24** (see `engines` in package.json).

## 0.1.13

### Patch Changes

- [`7dd7ba5`](https://github.com/Facefall/pi-memory/commit/7dd7ba513e64014ccbd1382ace795fe1c18116b4) Thanks [@Facefall](https://github.com/Facefall)! - Add offline Write → Consolidate → Retrieve loop: session enqueue on shutdown, stage1/phase2 pipeline, MEMORY.md indexing, OS scheduler, and `/memory --verbose` diagnostics.
