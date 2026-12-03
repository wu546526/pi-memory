---
"@chendpoc/pi-memory": patch
---

Timestamp `error()` log lines and reject dead shutdown-queue rows at enqueue time.

`cli/log.ts` `error()` now prefixes each line with a local `YYYY-MM-DD HH:MM:SS` timestamp, so `maintenance.err.log` can be windowed by log-scrapers instead of being matched cumulatively (historical errors were permanently counted and re-triggered false-positive alerts on every cooldown reset — see the 2026-12-04 drain-shutdown-queue observation case).

`enqueueShutdownMetadata` now skips entries with an empty/blank `sessionFile`: the drain reader already filtered them, but rows were still appended, accumulating dead lines that can never be processed (365 found on 2026-12-04).
