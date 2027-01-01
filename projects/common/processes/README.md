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
- Options: `cwd`, `env` (extends this process's environment, or replaces it with `replaceEnvironment`), `input`, `timeout`, `maxBuffer` (64 MiB by default), `group` (a process group of its own, which ends when this process exits, `executeAsync` only), and `output` of `capture`, `inherit`, `tee` (capture and also relay to this process as it prints; `executeAsync` only, `execute` reports status 1), or `{ file }`.

`SnapshotsService` writes both sides of a branch into temporary folders, never touching the repository's index or files. `base` defaults to `origin/HEAD`, origin's default branch, else `main`, else `origin/main`; a branch only origin has needs no `origin/`. A local branch of that name wins, even one behind origin's: `origin/main`, given as `--base` or as `defaultBase` in `nx.json`, avoids a stale `main`. Without `head`, the after side is the working tree.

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

`prepare` links from the nearest `node_modules` at or above `workingDirectory` that holds a package or pnpm's store, at the same place in each side. With none it throws `NotInstalledError`. Yarn Plug'n'Play fills none, so it is not supported. What a dependency links to is the first of these that applies:

- `file:`, `link:`, `portal:`: the folder it names, when the side holds it.
- A link in the dependent's own `node_modules` to a folder the side holds: that folder, whatever the range.
- `workspace:`: the side's own package of that name.
- A version range (`*`, `^1.0.0`): the package installed from outside the repository when it satisfies the range, so a fixture of the same name never replaces it. Else the side's own package whose version satisfies it, else what is installed. As in npm, a prerelease such as `1.2.0-beta.1` does not satisfy `^1.0.0`.
- `npm:`, `catalog:`: only what its installed link leads to.

`FileChangesService.list({ base, head, workingDirectory })` names the files a branch added, deleted and modified, for a caller that takes its projects from the checked-out files.

`ProjectMovesService.pairProjects({ branch, workingDirectory })` says which project folder before the branch became which after it: one that kept its name, or whose files mostly moved there. `findFolderBefore(folder, moves)` then says which folder a project had before, if any, and `FileMovesService.list({ branch, projectMoves, workingDirectory })` where each file went.

`SidesService.exchange` runs a Node script for each side at once, giving each a request file and reading its output file. Its callbacks get the side's snapshot and its name, `before` or `after`. Each side's heap is 30% of the memory this process may use, a container's limit included, so two fit beside what they keep outside it. Memory that other programs use is not counted: on a busy machine set a smaller heap with `NODE_OPTIONS=--max-old-space-size=<megabytes>`, which wins, as does a heap this process's own flags set. Sides start without the variables a git hook sets, such as `GIT_DIR`; `environmentFor` then makes each side's variables from the rest, and may remove any. A `.ts` script gets SWC's ESM loader, resolved from the working folder, when this process names none.

```ts
const { after, before } = await sidesService.exchange({
  branch,
  outputSchema: z.object({ files: z.number() }),
  prefix: "my-tool-sides-",
  requestFor: (snapshot) => ({ directory: snapshot.directory }), // undefined starts nothing
  script: fileURLToPath(import.meta.resolve("my-tool/side")),
});
```

`ComparisonDeliveryService` delivers a comparison's report: `readDestination` checks the `--output` file and `--maximum-characters` limit before anything is compared, and `deliver` writes or prints the report, or the caller's `nothingChanged` sentence. `deliverNothing` says that no project is affected, and leaves the file empty.

`WorkspaceProjectService.find({ configurationPath, workspaceRoot })` finds the deepest project holding a configuration, for an Nx plugin whose target there covers the workspace. It returns `undefined` when none does, and throws, naming the path, when the path names no file. `findProjects({ files, workspaceRoot })` keeps the folders of the manifests a plugin matched that Nx itself takes for projects: those with a `project.json`, those whose `package.json` the workspace's package globs match, and the root when its `package.json` has an `nx` key. A target on any other folder would add a project or break the graph. `listProjects(workspaceRoot)` finds the same folders where Nx hands over no files, such as an install script, by listing the workspace's files as Nx does, without those `.gitignore` and `.nxignore` leave out.

`ConfigurationInputsService.list({ configurations, workspaceRoot })` takes the configurations each project's tasks read and gives them, with every file they import, as Nx inputs. `isTracked` is false where Nx sees no change to one, being ignored or outside the workspace: such a task must not be cached.

`ConfigurationSourcesService.list(configurationPath)` names a configuration and every file it imports, however far, by absolute path, so that a plugin can make each an input. Types and installed packages are left out. It reads the imports without running them, so one whose name is built at run time is missed.

`TaskOutputsService.toOutput({ file, projectRoot, workspaceRoot })` words a file a task writes as an Nx output (`{projectRoot}/…` or `{workspaceRoot}/…`), or gives nothing for one outside the workspace. `listIgnored(files, workspaceRoot)` names those git or a `.nxignore` ignores: Nx hashes none of them, so a task that edits one must not be cached. When git cannot say, as outside a repository, it names every file and gives git's words as the `problem`.

`NxService.listAffected({ base, head, target })` names the projects, with their folders, whose `target` task `nx affected` would run. Without `head`, uncommitted work counts. Every command runs the Nx installed in the workspace with `node`, so none assumes a package manager.

## Test

```bash
nx run processes:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/ic-suite/conformetry-templates/nestjs-service-project) conformetry template.
