# processes

Runs child processes for every project: no shell, never throws, and every outcome comes back as a result.

```ts
const result = await executionService.executeAsync(["git", "status", "--short"], { cwd });
```

- `execute`, `executeAsync`: return `{ status, stdout, stderr, timedOut, failure? }`. A command that never started or died to a signal reports status 1 with `failure`.
- `executeOrThrow`, `executeAsyncOrThrow`: throw `❌ <command> exited <status>: <stderr>` unless the command exits 0.
- Options: `cwd`, `env` (extends this process's environment, or replaces it with `replaceEnvironment`), `input`, `timeout`, `maxBuffer` (64 MiB by default), and `output` of `capture`, `inherit`, `tee` (capture and also relay to this process as it prints; `executeAsync` only, `execute` reports status 1), or `{ file }`.

## Test

```bash
nx run processes:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
