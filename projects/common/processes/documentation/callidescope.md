<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/processes`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 215 |
| Files | 65 |
| Calls traced | 239 |
| Call stacks | 40 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 27 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `NxExecutorService.runBatch`** — depth ≥ 7 · exported

```text
🚀 NxExecutorService.runBatch(…): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:279]
   ↳ Runs the tasks Nx batched, with one run for each distinct command.
  └─> NxExecutorService.judgeGroup<Options>(group: NxBatchGroup<Options>): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:140]
     ↳ Judges a group from one run: charged projects fail, or all of them when a failing run charges none.
    └─> NxExecutorService.explain(…): Promise<NxTaskResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:65]
       ↳ Reruns a charged project alone for the tool's own report. It stays failed even if the rerun passes.
      └─> NxExecutorService.runAlone(…): Promise<NxTaskResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:205]
         ↳ Runs a group's tool over one task's project, keeping what it printed.
        └─> NxExecutorService.run(command: Command, workspaceRoot: string): Promise<ExecutionResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193]
           ↳ Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`.
          └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
             ↳ Runs a command to completion without blocking. Never rejects.
            └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
               ↳ A child's folder, environment, deadline and three standard streams.
```

**2. `SidesService.exchange`** — depth ≥ 7 · exported

```text
🚀 SidesService.exchange(…): Promise<ExchangeResults<Output>> [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:275]
   ↳ Runs a script for each side at once, exchanging JSON files with it.
  └─> SidesService.settle(results: SideResults, scrub: (text: string) => string): SideResults [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:207]
     ↳ Passes both sides' logs on, then throws if either failed.
    └─> SidesService.requireSuccess(results: SideResults): SideResults [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:192]
       ↳ Throws once both have ended, if either did not exit 0.
      └─> SidesFailedError.constructor(failures: SideFailure[]): SidesFailedError [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:89]
        └─> SidesFailedError.map(…)(failure: SideFailure): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:91]
          └─> SidesFailedError.describe([side, result]: SideFailure): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:97]
             ↳ One side's line of the failure message.
            └─> SidesFailedError.describeSignal(side: Side, signal: NodeJS.Signals, stderr: string): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:112]
               ↳ A killed side's line, with the end of what it logged.
```

**3. `SnapshotsService.prepare`** — depth ≥ 7 · exported

```text
🚀 SnapshotsService.prepare({ directory, root }: LinkArguments): void [projects/common/processes/src/modules/snapshots/snapshots.service.ts:363]
   ↳ Makes a side ready to run: a repository of its own, so its tools ignore the checkout around it, then the installed…
  └─> LinksService.link({ directory, root }: LinkArguments): void [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:298]
     ↳ Links the packages `root` installed into the snapshot at `directory`, writing nothing in `root`.
    └─> LinksService.readManifests(snapshot: string): Manifest[] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:250]
       ↳ The snapshot's packages, shallowest first, as fixtures repeat names.
      └─> LinksService.map(…)(folder: string): Manifest [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:258]
        └─> LinksService.readManifest(snapshot: string, folder: string): Manifest [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:220]
           ↳ Reads a folder's `package.json`. A fixture's or template's may not parse.
          └─> LinksService.flatMap(…)(…): [string, unknown][] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:233]
            └─> LinksService.listEntries(value: unknown): [string, unknown][] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:191]
               ↳ A plain object's entries; nothing for any other value.
```

<details>
<summary>37 more call stacks</summary>

**4. `ProjectMovesService.pairProjects`** — depth ≥ 6 · exported

```text
🚀 ProjectMovesService.pairProjects(…): Map<string, string | undefined> [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:115]
   ↳ Each project's folder before, to its folder now: where its name or most files went.
  └─> ProjectMovesService.listFileMoves(…): FileMove[] [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:40]
     ↳ The folders of the projects each file was and is in, a kept file staying.
    └─> ProjectMovesService.map(…)(file: string): { from: string | undefined; to: string | undefined; } [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:50]
      └─> ProjectMovesService.findHolder(…): string | undefined [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:86]
         ↳ The deepest of the folders a file is in: its own project's.
        └─> ProjectMovesService.toSorted(…)(first: string, second: string): number [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:96]
          └─> depthOf(folder: string): number [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.constants.ts:21]
             ↳ Orders the folders above one file; `.` is above them all.
```

**5. `FileMovesService.list`** — depth 6 · exported

```text
🚀 FileMovesService.list(…): Map<string, string | undefined> [projects/common/processes/src/modules/snapshots/modules/file-moves/file-moves.service.ts:66]
   ↳ Each moved file's path before, to the one after.
  └─> FileMovesService.listTaken(renames: ReadonlyMap<string, string>, projectMoves: Moves): Set<string> [projects/common/processes/src/modules/snapshots/modules/file-moves/file-moves.service.ts:41]
     ↳ The places git renamed files to. One edited in place claims its own, unless its project came from another folder.
    └─> FileMovesService.flatMap(…)(this: undefined, [from, to]: [string, string]): string[] [projects/common/processes/src/modules/snapshots/modules/file-moves/file-moves.service.ts:48]
      └─> ProjectMovesService.findHolder(…): string | undefined [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:86]
         ↳ The deepest of the folders a file is in: its own project's.
        └─> ProjectMovesService.toSorted(…)(first: string, second: string): number [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:96]
          └─> depthOf(folder: string): number [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.constants.ts:21]
             ↳ Orders the folders above one file; `.` is above them all.
```

**6. `LinksService.link`** — depth ≥ 6 · exported

```text
🚀 LinksService.link({ directory, root }: LinkArguments): void [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:298]
   ↳ Links the packages `root` installed into the snapshot at `directory`, writing nothing in `root`.
  └─> LinksService.readManifests(snapshot: string): Manifest[] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:250]
     ↳ The snapshot's packages, shallowest first, as fixtures repeat names.
    └─> LinksService.map(…)(folder: string): Manifest [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:258]
      └─> LinksService.readManifest(snapshot: string, folder: string): Manifest [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:220]
         ↳ Reads a folder's `package.json`. A fixture's or template's may not parse.
        └─> LinksService.flatMap(…)(…): [string, unknown][] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:233]
          └─> LinksService.listEntries(value: unknown): [string, unknown][] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:191]
             ↳ A plain object's entries; nothing for any other value.
```

**7. `SnapshotsService.listDeletions`** — depth ≥ 6 · exported

```text
🚀 SnapshotsService.listDeletions(args: Omit<CompareArguments, "prefix">): Deletions [projects/common/processes/src/modules/snapshots/snapshots.service.ts:294]
   ↳ The base ref and files deleted since the branch left it, renamed ones included. Refuses a head that is not checked out.
  └─> SnapshotsService.resolveSides(…): { baseName: string; headCommit: string; mergeBase: string; } [projects/common/processes/src/modules/snapshots/snapshots.service.ts:193]
     ↳ The head commit, the base's name, and where the head left it.
    └─> SnapshotsService.hasBranch(root: string, name: string): boolean [projects/common/processes/src/modules/snapshots/snapshots.service.ts:159]
       ↳ Whether the repository has a local branch of this name.
      └─> SnapshotsService.run({ args, directory, index }: GitArguments): ExecutionResult [projects/common/processes/src/modules/snapshots/snapshots.service.ts:209]
         ↳ Runs git with an argument list, never a shell. Never throws.
        └─> ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
           ↳ This process's environment, less the variables named.
          └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**8. `SnapshotsService.open`** — depth ≥ 6 · exported

```text
🚀 SnapshotsService.open(args: CompareArguments): Branch [projects/common/processes/src/modules/snapshots/snapshots.service.ts:323]
   ↳ Writes out the branch and the point where it left `base` into temporary folders named from `prefix`, which the caller…
  └─> SnapshotsService.resolveSides(…): { baseName: string; headCommit: string; mergeBase: string; } [projects/common/processes/src/modules/snapshots/snapshots.service.ts:193]
     ↳ The head commit, the base's name, and where the head left it.
    └─> SnapshotsService.hasBranch(root: string, name: string): boolean [projects/common/processes/src/modules/snapshots/snapshots.service.ts:159]
       ↳ Whether the repository has a local branch of this name.
      └─> SnapshotsService.run({ args, directory, index }: GitArguments): ExecutionResult [projects/common/processes/src/modules/snapshots/snapshots.service.ts:209]
         ↳ Runs git with an argument list, never a shell. Never throws.
        └─> ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
           ↳ This process's environment, less the variables named.
          └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**9. `NxExecutorService.runProject`** — depth ≥ 4 · exported

```text
🚀 NxExecutorService.runProject(…): Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:312]
   ↳ Runs one project's task, when batching is off or a task stands alone.
  └─> NxExecutorService.run(command: Command, workspaceRoot: string): Promise<ExecutionResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193]
     ↳ Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`.
    └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
       ↳ Runs a command to completion without blocking. Never rejects.
      └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
         ↳ A child's folder, environment, deadline and three standard streams.
```

**10. `ExecutionService.executeAsyncOrThrow`** — depth 3 · exported

```text
🚀 ExecutionService.executeAsyncOrThrow(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:359]
   ↳ Runs a command without blocking, and rejects unless it exits 0.
  └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
     ↳ Runs a command to completion without blocking. Never rejects.
    └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
       ↳ A child's folder, environment, deadline and three standard streams.
```

**11. `GitService.setGlobalConfig`** — depth 3 · exported

```text
🚀 GitService.setGlobalConfig(name: string, value: string): void [projects/common/processes/src/modules/git/git.service.ts:39]
   ↳ Sets a global Git setting, streaming what Git prints, and throws when it fails.
  └─> ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:371]
     ↳ Runs a command and throws unless it exits 0, as `set -e` would.
    └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
       ↳ Runs a command to completion, returning its output and exit code.
```

**12. `GithubService.upsertComment`** — depth 3 · exported

```text
🚀 GithubService.upsertComment({ body, ...wanted }: UpsertCommentArguments): ExecutionResult [projects/common/processes/src/modules/github/github.service.ts:84]
   ↳ Updates the comment `findComment` finds, else creates one. A failed write is returned.
  └─> GithubService.findComment({ author, marker, pullRequest, }: FindCommentArguments): number | undefined [projects/common/processes/src/modules/github/github.service.ts:48]
     ↳ Returns the id of the author's oldest comment starting with `marker`.
    └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
       ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**13. `NxExecutorService.holdersOf`** — depth 3 · exported

```text
🚀 NxExecutorService.holdersOf(files: readonly string[], roots: readonly string[]): ReadonlySet<string> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:229]
   ↳ Every root whose directory holds a file, so a nested project's parent too.
  └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
     ↳ The roots whose directory holds a file, matched on whole path segments.
    └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**14. `NxExecutorService.ownersOf`** — depth 3 · exported

```text
🚀 NxExecutorService.ownersOf(files: readonly string[], roots: readonly string[]): NxOwnedFiles [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:245]
   ↳ The deepest root holding each file, so a nested project's parent is not charged.
  └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
     ↳ The roots whose directory holds a file, matched on whole path segments.
    └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**15. `WorkspaceProjectService.find`** — depth ≥ 3 · exported

```text
🚀 WorkspaceProjectService.find(…): string | undefined [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:54]
   ↳ The deepest project holding the workspace configuration, `.` for the root's, if one does.
  └─> WorkspaceProjectService.isProject({ projectRoot, workspaceRoot }: IsProjectArguments): boolean [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:80]
     ↳ Whether a folder is an Nx project.
    └─> WorkspaceProjectService.isNamedPackage(manifestPath: string): boolean [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:33]
       ↳ Whether a `package.json` names a package, which is what makes it a project.
```

**16. `NxService.listAffected`** — depth 3 · exported

```text
🚀 NxService.listAffected({ base, head, target, }: AffectedArguments): AffectedProject[] [projects/common/processes/src/modules/nx/nx.service.ts:65]
   ↳ Names, sorted, the projects `nx affected` would run `target` for.
  └─> NxService.run(args: readonly string[], options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/nx/nx.service.ts:110]
     ↳ Runs the workspace's installed `nx`, with the arguments after `nx`.
    └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
       ↳ Runs a command to completion, returning its output and exit code.
```

**17. `ProjectMovesService.findHolder`** — depth 3 · exported

```text
🚀 ProjectMovesService.findHolder(…): string | undefined [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:86]
   ↳ The deepest of the folders a file is in: its own project's.
  └─> ProjectMovesService.toSorted(…)(first: string, second: string): number [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:96]
    └─> depthOf(folder: string): number [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.constants.ts:21]
       ↳ Orders the folders above one file; `.` is above them all.
```

**18. `ScratchService.create`** — depth ≥ 3 · exported

```text
🚀 ScratchService.create(prefix: string): string [projects/common/processes/src/modules/snapshots/modules/scratch/scratch.service.ts:77]
   ↳ Makes a temporary folder named from `prefix`, after clearing leftovers.
  └─> ScratchService.removeLeftovers(temporary: string, prefix: string): void [projects/common/processes/src/modules/snapshots/modules/scratch/scratch.service.ts:54]
     ↳ Removes what interrupted runs left: Ctrl-C ends a run before its `finally`.
    └─> ScratchService.removeLeftover(folder: string): void [projects/common/processes/src/modules/snapshots/modules/scratch/scratch.service.ts:38]
       ↳ Removes a leftover folder. A link or a younger one stays.
```

**19. `SupervisorService.detach`** — depth 3 · exported

```text
🚀 SupervisorService.detach(command: Command): void [projects/common/processes/src/modules/supervisor/supervisor.service.ts:33]
   ↳ Starts a command that keeps running after this process, and returns without waiting for it.
  └─> ExecutionService.startDetached(command: Command): void [projects/common/processes/src/modules/execution/execution.service.ts:421]
     ↳ Starts a command that outlives this process, without waiting. Never throws: a command that never starts goes unreported.
    └─> ExecutionService.on(…)(): void [projects/common/processes/src/modules/execution/execution.service.ts:430]
```

**20. `ExecutionService.executeAsync`** — depth 2 · exported

```text
🚀 ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
   ↳ Runs a command to completion without blocking. Never rejects.
  └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
     ↳ A child's folder, environment, deadline and three standard streams.
```

**21. `ExecutionService.executeOrThrow`** — depth 2 · exported

```text
🚀 ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:371]
   ↳ Runs a command and throws unless it exits 0, as `set -e` would.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**22. `ExecutionService.readEnvironmentWithout`** — depth 2 · exported

```text
🚀 ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
   ↳ This process's environment, less the variables named.
  └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**23. `ExecutionService.startDetached`** — depth 2 · exported

```text
🚀 ExecutionService.startDetached(command: Command): void [projects/common/processes/src/modules/execution/execution.service.ts:421]
   ↳ Starts a command that outlives this process, without waiting. Never throws: a command that never starts goes unreported.
  └─> ExecutionService.on(…)(): void [projects/common/processes/src/modules/execution/execution.service.ts:430]
```

**24. `GitService.getConfig`** — depth 2 · exported

```text
🚀 GitService.getConfig(name: string, options?: { global?: boolean; }): string | undefined [projects/common/processes/src/modules/git/git.service.ts:24]
   ↳ Reads one Git setting.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**25. `GithubService.downloadRunArtifact`** — depth 2 · exported

```text
🚀 GithubService.downloadRunArtifact(runId: string, name: string, directory: string): ExecutionResult [projects/common/processes/src/modules/github/github.service.ts:29]
   ↳ Downloads the named artifact of a workflow run into `directory`.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**26. `GithubService.findComment`** — depth 2 · exported

```text
🚀 GithubService.findComment({ author, marker, pullRequest, }: FindCommentArguments): number | undefined [projects/common/processes/src/modules/github/github.service.ts:48]
   ↳ Returns the id of the author's oldest comment starting with `marker`.
  └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
     ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**27. `HelmService.lint`** — depth 2 · exported

```text
🚀 HelmService.lint(chartArguments: readonly string[]): ExecutionResult [projects/common/processes/src/modules/helm/helm.service.ts:23]
   ↳ Lints a chart strictly, streaming what Helm prints.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**28. `HelmService.template`** — depth 2 · exported

```text
🚀 HelmService.template(…): ExecutionResult [projects/common/processes/src/modules/helm/helm.service.ts:33]
   ↳ Templates a release into `file`.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**29. `WorkspaceProjectService.isProject`** — depth 2 · exported

```text
🚀 WorkspaceProjectService.isProject({ projectRoot, workspaceRoot }: IsProjectArguments): boolean [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:80]
   ↳ Whether a folder is an Nx project.
  └─> WorkspaceProjectService.isNamedPackage(manifestPath: string): boolean [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:33]
     ↳ Whether a `package.json` names a package, which is what makes it a project.
```

**30. `NxService.graph`** — depth 2 · exported

```text
🚀 NxService.graph(file: string): void [projects/common/processes/src/modules/nx/nx.service.ts:57]
   ↳ Writes the project graph to `file`.
  └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
     ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**31. `NxService.run`** — depth 2 · exported

```text
🚀 NxService.run(args: readonly string[], options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/nx/nx.service.ts:110]
   ↳ Runs the workspace's installed `nx`, with the arguments after `nx`.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**32. `NxService.showProjects`** — depth 2 · exported

```text
🚀 NxService.showProjects(patterns: string): string[] [projects/common/processes/src/modules/nx/nx.service.ts:118]
   ↳ Names the projects matching a comma-separated pattern list.
  └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
     ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**33. `ComparisonDeliveryService.deliver`** — depth 2 · exported

```text
🚀 ComparisonDeliveryService.deliver(args: DeliverReportArguments): Promise<void> [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:88]
   ↳ Writes or prints what changed, saying so when nothing did.
  └─> ComparisonDeliveryService.refuseReportOverLimit(markdown: string | undefined, maximumCharacters: number | undefined): string [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:60]
     ↳ The text to publish: the renderer gives none when the limit holds none of it.
```

**34. `ComparisonDeliveryService.deliverNothing`** — depth 2 · exported

```text
🚀 ComparisonDeliveryService.deliverNothing(destination: ComparisonDestination): Promise<void> [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:100]
   ↳ Leaves an empty report where a file was asked for, when nothing was compared.
  └─> ComparisonDeliveryService.write(report: string, output: string | undefined): Promise<void> [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:74]
     ↳ Writes a report to the output file, or else prints it.
```

**35. `ComparisonDeliveryService.readDestination`** — depth 2 · exported

```text
🚀 ComparisonDeliveryService.readDestination(args: ReadDestinationArguments): ComparisonDestination [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:107]
   ↳ Checks a destination, so that a run fails before it compares anything.
  └─> ComparisonDeliveryService.refuseMissingOutputFolder(output: string | undefined): void [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:46]
     ↳ Refuses a report file in a folder that does not exist, before comparing.
```

**36. `EntriesService.readEntry`** — depth 2 · exported

```text
🚀 EntriesService.readEntry(directory: string, filePath: string): Buffer | string | undefined [projects/common/processes/src/modules/snapshots/modules/entries/entries.service.ts:43]
   ↳ What a side holds at a path: a file's bytes, or `link to` where a link points, never followed.
  └─> EntriesService.readTarget(location: string): string | undefined [projects/common/processes/src/modules/snapshots/modules/entries/entries.service.ts:29]
     ↳ Where a link points; `undefined` for anything else.
```

**37. `ProjectMovesService.listRenames`** — depth 2 · exported

```text
🚀 ProjectMovesService.listRenames(branch: Branch, workingDirectory: string): Map<string, string> [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:101]
   ↳ Git's renames, from the path before to the path after.
  └─> ProjectMovesService.pathsFrom({ root }: Branch, workingDirectory: string): (location: string) => string [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:161]
     ↳ Writes a path of the repository from one of its folders.
```

**38. `SidesService.readSides`** — depth ≥ 2 · exported

```text
🚀 SidesService.readSides(…): Record<Side, Value> [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:325]
   ↳ What each side measured, or one error naming every side that could not.
  └─> SidesService.forEachSide(…)(side: Side): Value | undefined [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:330]
```

**39. `SupervisorService.sequence`** — depth 2 · exported

```text
🚀 SupervisorService.sequence(commands: readonly Command[], options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/supervisor/supervisor.service.ts:41]
   ↳ Runs commands in order, stopping at the first that fails.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**40. `SupervisorService.wait`** — depth 2 · exported

```text
🚀 SupervisorService.wait(seconds: number): Promise<void> [projects/common/processes/src/modules/supervisor/supervisor.service.ts:85]
   ↳ Waits the given number of seconds.
  └─> SupervisorService.anonymous(resolve: (value: void | PromiseLike<void>) => void): void [projects/common/processes/src/modules/supervisor/supervisor.service.ts:86]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ExecutionService.executeAsync` | 7 | `ExecutionService.resolveSpawnOptions`, `ExecutionService.on(…)`, `ExecutionService.drain`, `ExecutionService.feed`, `ExecutionService.buildResult`, `ExecutionService.settle`, `ExecutionService.describeThrown` | `projects/common/processes/src/modules/execution/execution.service.ts:300` |
| `ProjectMovesService.pairProjects` | 7 | `ProjectMovesService.listProjects`, `ProjectMovesService.listFileMoves`, `ProjectMovesService.pathsFrom`, `ProjectMovesService.toSorted(…)`, `ProjectMovesService.filter(…)`, `ProjectMovesService.flatMap(…)`, `ProjectMovesService.some(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:115` |
| `LinksService.link` | 7 | `NotInstalledError.constructor`, `LinksService.readManifests`, `LinksService.flatMap(…)`, `LinksService.findCopies`, `LinksService.linkInstalled`, `LinksService.linkWorkspace`, `LinksService.linkDeclared` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:298` |

<details>
<summary>95 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `SidesService.exchange` | 7 | `ScratchService.create`, `SidesService.withoutFolder`, `SidesService.writeRequests`, `SidesService.spawn`, `SidesService.startOf`, `SidesService.settle`, `SidesService.readOutputs` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:275` |
| `SnapshotsService.open` | 7 | `SnapshotsService.findRoot`, `SnapshotsService.resolveSides`, `ScratchService.create`, `SnapshotsService.writeWorkingTree`, `SnapshotsService.diff`, `SnapshotsService.flatMap(…)`, `SnapshotsService.writeSnapshot` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:323` |
| `NxExecutorService.judgeGroup` | 6 | `NxExecutorService.map(…)`, `NxExecutorService.run`, `NxExecutorService.commandOf`, `NxExecutorService.allTasks`, `NxExecutorService.chargedRoots`, `NxExecutorService.explain` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:140` |
| `NxService.listAffected` | 6 | `ExecutionService.requireSuccess`, `NxService.run`, `NxService.map(…)`, `NxService.filter(…)`, `NxService.toSorted(…)`, `NxService.map(…)` | `projects/common/processes/src/modules/nx/nx.service.ts:65` |
| `FileMovesService.list` | 6 | `ProjectMovesService.pathsFrom`, `ProjectMovesService.listRenames`, `FileMovesService.map(…)`, `FileMovesService.listTaken`, `FileMovesService.map(…)`, `FileMovesService.followProject` | `projects/common/processes/src/modules/snapshots/modules/file-moves/file-moves.service.ts:66` |
| `SnapshotsService.listDeletions` | 6 | `SnapshotsService.findRoot`, `SnapshotsService.resolveSides`, `SnapshotsService.resolveCommit`, `HeadNotCheckedOutError.constructor`, `SnapshotsService.filter(…)`, `SnapshotsService.git` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:294` |
| `NxExecutorService.fixGroup` | 5 | `NxExecutorService.map(…)`, `NxExecutorService.run`, `NxExecutorService.commandOf`, `NxExecutorService.allTasks`, `NxExecutorService.runAlone` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:80` |
| `GithubService.findComment` | 4 | `ExecutionService.requireSuccess`, `ExecutionService.execute`, `GithubService.filter(…)`, `GithubService.map(…)` | `projects/common/processes/src/modules/github/github.service.ts:48` |
| `NxExecutorService.runBatch` | 4 | `NxExecutorService.groupTasks`, `NxExecutorService.fixGroup`, `NxExecutorService.judgeGroup`, `NxExecutorService.printFailures` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:279` |
| `ProjectMovesService.listFileMoves` | 4 | `ProjectMovesService.map(…)`, `ProjectMovesService.map(…)`, `ProjectMovesService.map(…)`, `ProjectMovesService.map(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:40` |
| `SidesService.settle` | 4 | `SidesService.forEachSide(…)`, `SidesService.forEachSide`, `SidesService.leftOut`, `SidesService.requireSuccess` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:207` |
| `SnapshotsService.resolveSides` | 4 | `SnapshotsService.hasBranch`, `SnapshotsService.resolveCommit`, `SnapshotsService.findMergeBase`, `NoSharedCommitError.constructor` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:193` |
| `ExecutionService.executeAsyncOrThrow` | 3 | `ExecutionService.executeAsync`, `ExecutionService.requireSuccess`, `ExecutionService.commandLine` | `projects/common/processes/src/modules/execution/execution.service.ts:359` |
| `ExecutionService.executeOrThrow` | 3 | `ExecutionService.execute`, `ExecutionService.requireSuccess`, `ExecutionService.commandLine` | `projects/common/processes/src/modules/execution/execution.service.ts:371` |
| `NxExecutorService.runProject` | 3 | `NxExecutorService.run`, `NxExecutorService.commandOf`, `NxExecutorService.wantsFix` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:312` |
| `NxService.graph` | 3 | `ExecutionService.requireSuccess`, `ExecutionService.execute`, `NxService.commandOf` | `projects/common/processes/src/modules/nx/nx.service.ts:57` |
| `NxService.showProjects` | 3 | `ExecutionService.requireSuccess`, `ExecutionService.execute`, `NxService.commandOf` | `projects/common/processes/src/modules/nx/nx.service.ts:118` |
| `ProjectMovesService.findHolder` | 3 | `ProjectMovesService.toSorted(…)`, `ProjectMovesService.filter(…)`, `ProjectMovesService.filter(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:86` |
| `LinksService.linkInstalled` | 3 | `LinksService.listInstalled`, `LinksService.resolveTarget`, `LinksService.createLink` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:143` |
| `LinksService.readManifest` | 3 | `LinksService.listEntries`, `LinksService.flatMap(…)`, `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:220` |
| `LinksService.readManifests` | 3 | `LinksService.map(…)`, `LinksService.toSorted(…)`, `LinksService.findFolders` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:250` |
| `SidesService.readOutputs` | 3 | `SidesService.forEachSide(…)`, `SidesService.forEachSide`, `SideOutputError.constructor` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:158` |
| `SidesService.readSides` | 3 | `SidesService.forEachSide(…)`, `SidesService.forEachSide`, `UnmeasuredSideError.constructor` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:325` |
| `SnapshotsService.diff` | 3 | `SnapshotsService.git`, `SnapshotsService.addFile`, `SnapshotsService.countEdits` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:95` |
| `SnapshotsService.findRoot` | 3 | `SnapshotsService.run`, `NotARepositoryError.constructor`, `ExecutionService.requireSuccess` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:131` |
| `SnapshotsService.resolveCommit` | 3 | `UnknownRevisionError.constructor`, `SnapshotsService.run`, `ExecutionService.requireSuccess` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:175` |
| `SnapshotsService.writeSnapshot` | 3 | `SnapshotsService.git`, `SnapshotsService.map(…)`, `SnapshotsService.filter(…)` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:232` |
| `GithubService.upsertComment` | 2 | `GithubService.findComment`, `ExecutionService.execute` | `projects/common/processes/src/modules/github/github.service.ts:84` |
| `NxExecutorService.groupTasks` | 2 | `NxExecutorService.wantsFix`, `NxExecutorService.commandOf` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:108` |
| `NxExecutorService.run` | 2 | `ExecutionService.executeAsync`, `ExecutionService.stderrOf` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193` |
| `NxExecutorService.runAlone` | 2 | `NxExecutorService.run`, `NxExecutorService.commandOf` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:205` |
| `NxExecutorService.ownersOf` | 2 | `NxExecutorService.toSorted(…)`, `NxExecutorService.rootsHolding` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:245` |
| `WorkspaceProjectService.find` | 2 | `ConfigurationFileMissingError.constructor`, `WorkspaceProjectService.isProject` | `projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:54` |
| `NxService.run` | 2 | `ExecutionService.execute`, `NxService.commandOf` | `projects/common/processes/src/modules/nx/nx.service.ts:110` |
| `ComparisonDeliveryService.deliver` | 2 | `ComparisonDeliveryService.refuseReportOverLimit`, `ComparisonDeliveryService.write` | `projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:88` |
| `ComparisonDeliveryService.readDestination` | 2 | `ComparisonDeliveryService.refuseMissingOutputFolder`, `ComparisonDeliveryService.readMaximumCharacters` | `projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:107` |
| `ProjectMovesService.listProjects` | 2 | `ProjectMovesService.map(…)`, `ProjectMovesService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:60` |
| `ProjectMovesService.listRenames` | 2 | `ProjectMovesService.pathsFrom`, `ProjectMovesService.map(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:101` |
| `ProjectMovesService.flatMap(…)` | 2 | `ProjectMovesService.filter(…)`, `ProjectMovesService.map(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:125` |
| `ProjectMovesService.map(…)` | 2 | `ProjectMovesService.filter(…)`, `likenessOf` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:128` |
| `FileMovesService.flatMap(…)` | 2 | `ProjectMovesService.findHolder`, `ProjectMovesService.findFolderBefore` | `projects/common/processes/src/modules/snapshots/modules/file-moves/file-moves.service.ts:48` |
| `LinksService.linkDeclared` | 2 | `LinksService.flatMap(…)`, `LinksService.createLink` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:111` |
| `ScratchService.create` | 2 | `InvalidPrefixError.constructor`, `ScratchService.removeLeftovers` | `projects/common/processes/src/modules/snapshots/modules/scratch/scratch.service.ts:77` |
| `SidesService.commandFor` | 2 | `SidesService.flagsNotSet`, `SidesService.childFlags` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:97` |
| `SidesService.requireSuccess` | 2 | `SidesService.filter(…)`, `SidesFailedError.constructor` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:192` |
| `SidesService.startOf` | 2 | `ExecutionService.readEnvironmentWithout`, `SidesService.commandFor` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:295` |
| `SnapshotsService.findMergeBase` | 2 | `SnapshotsService.run`, `ExecutionService.requireSuccess` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:114` |
| `SnapshotsService.git` | 2 | `ExecutionService.requireSuccess`, `SnapshotsService.run` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:151` |
| `SnapshotsService.hasBranch` | 2 | `SnapshotsService.run`, `ExecutionService.requireSuccess` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:159` |
| `SnapshotsService.run` | 2 | `ExecutionService.readEnvironmentWithout`, `ExecutionService.execute` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:209` |
| `SnapshotsService.prepare` | 2 | `SnapshotsService.git`, `LinksService.link` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:363` |
| `ExecutionService.readEnvironmentWithout` | 1 | `ExecutionService.filter(…)` | `projects/common/processes/src/modules/execution/execution.service.ts:383` |
| `ExecutionService.startDetached` | 1 | `ExecutionService.on(…)` | `projects/common/processes/src/modules/execution/execution.service.ts:421` |
| `GitService.getConfig` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/git/git.service.ts:24` |
| `GitService.setGlobalConfig` | 1 | `ExecutionService.executeOrThrow` | `projects/common/processes/src/modules/git/git.service.ts:39` |
| `GithubService.downloadRunArtifact` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/github/github.service.ts:29` |
| `HelmService.lint` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/helm/helm.service.ts:23` |
| `HelmService.template` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/helm/helm.service.ts:33` |
| `NxExecutorService.allTasks` | 1 | `NxExecutorService.map(…)` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:40` |
| `NxExecutorService.explain` | 1 | `NxExecutorService.runAlone` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:65` |
| `NxExecutorService.rootsHolding` | 1 | `NxExecutorService.filter(…)` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186` |
| `NxExecutorService.holdersOf` | 1 | `NxExecutorService.rootsHolding` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:229` |
| `WorkspaceProjectService.isProject` | 1 | `WorkspaceProjectService.isNamedPackage` | `projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:80` |
| `ComparisonDeliveryService.deliverNothing` | 1 | `ComparisonDeliveryService.write` | `projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:100` |
| `EntriesService.readEntry` | 1 | `EntriesService.readTarget` | `projects/common/processes/src/modules/snapshots/modules/entries/entries.service.ts:43` |
| `ProjectMovesService.map(…)` | 1 | `ProjectMovesService.findHolder` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:50` |
| `ProjectMovesService.map(…)` | 1 | `ProjectMovesService.readName` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:65` |
| `ProjectMovesService.toSorted(…)` | 1 | `depthOf` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:96` |
| `FileMovesService.followProject` | 1 | `ProjectMovesService.findHolder` | `projects/common/processes/src/modules/snapshots/modules/file-moves/file-moves.service.ts:26` |
| `FileMovesService.listTaken` | 1 | `FileMovesService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/file-moves/file-moves.service.ts:41` |
| `LinksService.createLink` | 1 | `LinksService.createFolder` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:57` |
| `LinksService.findCopies` | 1 | `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:77` |
| `LinksService.findFolders` | 1 | `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:93` |
| `LinksService.flatMap(…)` | 1 | `LinksService.findFolders` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:98` |
| `LinksService.flatMap(…)` | 1 | `LinksService.resolveTarget` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:125` |
| `LinksService.linkWorkspace` | 1 | `LinksService.createLink` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:176` |
| `LinksService.listInstalled` | 1 | `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:198` |
| `LinksService.flatMap(…)` | 1 | `LinksService.listInstalled` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:203` |
| `LinksService.flatMap(…)` | 1 | `LinksService.listEntries` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:233` |
| `LinksService.map(…)` | 1 | `LinksService.readManifest` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:258` |
| `ScratchService.removeLeftovers` | 1 | `ScratchService.removeLeftover` | `projects/common/processes/src/modules/snapshots/modules/scratch/scratch.service.ts:54` |
| `SideOutputError.constructor` | 1 | `SideOutputError.map(…)` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:66` |
| `SidesFailedError.constructor` | 1 | `SidesFailedError.map(…)` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:89` |
| `SidesFailedError.map(…)` | 1 | `SidesFailedError.describe` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:91` |
| `SidesFailedError.describe` | 1 | `SidesFailedError.describeSignal` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:97` |
| `SidesService.childFlags` | 1 | `SidesService.replaceAll(…)` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:64` |
| `SidesService.flagsNotSet` | 1 | `SidesService.filter(…)` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:114` |
| `SidesService.forEachSide(…)` | 1 | `SidesService.readOutput` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:166` |
| `SidesService.spawn` | 1 | `SidesService.run` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:230` |
| `SidesService.run` | 1 | `ExecutionService.executeAsync` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:233` |
| `SidesService.writeRequests` | 1 | `SideRequestError.constructor` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:256` |
| `SnapshotsService.writeWorkingTree` | 1 | `SnapshotsService.git` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:262` |
| `SupervisorService.detach` | 1 | `ExecutionService.startDetached` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:33` |
| `SupervisorService.sequence` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:41` |
| `SupervisorService.wait` | 1 | `SupervisorService.anonymous` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:85` |

</details>
<!-- callidescope:end -->
