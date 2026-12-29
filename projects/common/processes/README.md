# processes

Runs child processes for every project: no shell, never throws, and every outcome comes back as a result.

```ts
const result = await executionService.executeAsync(["git", "status", "--short"], { cwd });
```

- `execute`, `executeAsync`: return `{ status, stdout, stderr, timedOut, failure? }`. A command that never started or died to a signal reports status 1 with `failure`.
- `executeOrThrow`, `executeAsyncOrThrow`: throw `❌ <command> exited <status>: <stderr>` unless the command exits 0.
- Options: `cwd`, `env` (extends this process's environment, or replaces it with `replaceEnvironment`), `input`, `timeout`, `maxBuffer` (64 MiB by default), and `output` of `capture`, `inherit`, `tee` (capture and also relay to this process as it prints; `executeAsync` only, `execute` reports status 1), or `{ file }`.

`SnapshotsService` writes both sides of a branch into temporary folders, never touching the repository's index or files. `base` defaults to `main`, else `origin/main`; without `head`, the after side is the working tree.

```ts
const branch = snapshotsService.open({ prefix: "my-tool-", workingDirectory: cwd });

try {
  compare(branch);
} finally {
  snapshotsService.remove(branch);
}
```

`NxService.listAffected({ base, head, target })` names the projects, with their folders, whose `target` task `nx affected` would run. Without `head`, uncommitted work counts.

## Test

```bash
nx run processes:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
