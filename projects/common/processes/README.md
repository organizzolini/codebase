# processes

Runs child processes for every project: no shell, never throws, and every outcome comes back as a result.

```ts
const result = await executionService.executeAsync(
  ["git", "status", "--short"],
  { cwd },
);
```

- `execute`, `executeAsync`: return `{ status, stdout, stderr, timedOut, failure? }`. A command that never started or died to a signal reports status 1 with `failure`.
- `executeOrThrow`, `executeAsyncOrThrow`: throw `❌ <command> exited <status>: <stderr>` unless the command exits 0.
- Options: `cwd`, `env` (extends this process's environment, or replaces it with `replaceEnvironment`), `input`, `timeout`, `maxBuffer` (64 MiB by default), and `output` of `capture`, `inherit`, `tee` (capture and also relay to this process as it prints; `executeAsync` only, `execute` reports status 1), or `{ file }`.

`SnapshotsService` writes both sides of a branch into temporary folders, never touching the repository's index or files. `base` defaults to `origin/HEAD`, origin's default branch, else `main`, else `origin/main`; a branch only origin has needs no `origin/`. Without `head`, the after side is the working tree.

```ts
const branch = snapshotsService.open({
  prefix: "my-tool-",
  workingDirectory: cwd,
});

try {
  // Each side a repository of its own, then linked to the installed packages.
  snapshotsService.prepare({ branch, workingDirectory: cwd });
  compare(branch);
} finally {
  snapshotsService.remove(branch);
}
```

`prepare` links from the nearest `node_modules` at or above `workingDirectory`, at the same place in each side. A dependency links to a side's own package when one has that name and a version satisfying the range, however the range is written (`workspace:*`, `*`, `^1.0.0`), else to the installed one. With no `node_modules` it throws `NotInstalledError`. Yarn Plug'n'Play has none, so it is not supported.

`DeletionsService.list({ base, head, workingDirectory })` names the files a branch deleted, for a caller that takes its projects from the checked-out files.

`ProjectMovesService.pairProjects({ branch, workingDirectory })` says which project folder before the branch became which after it: one that kept its name, or whose files mostly moved there. `findFolderBefore(folder, moves)` then says which folder a project had before, if any, and `FileMovesService.list({ branch, projectMoves, workingDirectory })` where each file went.

`SidesService.exchange` runs a Node script for each side at once, giving each a request file and reading its output file. Its callbacks get the side's snapshot and its name, `before` or `after`. Each side's heap is 30% of the memory this process may use, a container's limit included, so two fit beside what they keep outside it. A heap that `NODE_OPTIONS` or this process's own flags set wins. Sides start without the variables a git hook sets, such as `GIT_DIR`; `environmentFor` then makes each side's variables from the rest, and may remove any. A `.ts` script gets SWC's ESM loader, resolved from the working folder, when this process names none.

```ts
const { after, before } = await sidesService.exchange({
  branch,
  outputSchema: z.object({ files: z.number() }),
  prefix: "my-tool-sides-",
  requestFor: (snapshot) => ({ directory: snapshot.directory }), // undefined starts nothing
  script: fileURLToPath(import.meta.resolve("my-tool/side")),
});
```

`ComparisonDeliveryService` delivers a comparison's report: `readDestination` checks the `--output` file and `--maximum-characters` limit before anything is compared, and `deliver` writes or prints the report, or the caller's `nothingChanged` sentence.

`WorkspaceProjectService.find({ configurationPath, workspaceRoot })` finds the deepest project holding a configuration, for an Nx plugin whose target there covers the workspace. It returns `undefined` when none does, and throws, naming the path, when the path names no file.

`NxService.listAffected({ base, head, target })` names the projects, with their folders, whose `target` task `nx affected` would run. Without `head`, uncommitted work counts. Every command runs the Nx installed in the workspace with `node`, so none assumes a package manager.

## Test

```bash
nx run processes:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
