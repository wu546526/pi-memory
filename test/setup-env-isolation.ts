// Host machines run pi-memory with PI_MEMORY_* runtime config in their shell
// environment (embedder, scheduler-sync skip, dim...). Vitest inherits it, which
// makes tests assert leaked values instead of library defaults (see issue #2).
// Strip them once up front; tests that need env vars set their own.
for (const key of Object.keys(process.env)) {
  if (key.startsWith("PI_MEMORY_")) delete process.env[key];
}
