<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/processes`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 260 |
| Files | 80 |
| Calls traced | 290 |
| Call stacks | 54 |
| Deepest stack | 8 |
| Stacks through recursion | 0 |
| Unfollowable calls | 31 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `SnapshotsService.open`** — depth ≥ 8 · exported

```text
🚀 SnapshotsService.open(args: CompareArguments): Branch [projects/common/processes/src/modules/snapshots/snapshots.service.ts:267]
   ↳ Writes out the branch and the point where it left `base` into temporary folders named from `prefix`, which the caller…
  └─> SnapshotsService.resolve({ base, head, workingDirectory, }: Omit<CompareArguments, "prefix">): Revisions [projects/common/processes/src/modules/snapshots/snapshots.service.ts:325]
     ↳ The commits to compare: the head's, and where it left the base.
    └─> SnapshotsService.resolveBase(…): { baseCommit: string; baseName: string; } [projects/common/processes/src/modules/snapshots/snapshots.service.ts:142]
       ↳ The base's name and commit: the one named, or origin's of that name.
      └─> SnapshotsService.resolveCommit(root: string, reference: string): string | undefined [projects/common/processes/src/modules/snapshots/snapshots.service.ts:162]
         ↳ The commit a ref names, if any. A leading `-` would read as an option.
        └─> SnapshotsService.findCommit(root: string, args: string[]): string | undefined [projects/common/processes/src/modules/snapshots/snapshots.service.ts:112]
           ↳ The commit git answers with, if any.
          └─> SnapshotsService.run({ args, directory, index }: GitArguments): ExecutionResult [projects/common/processes/src/modules/snapshots/snapshots.service.ts:174]
             ↳ Runs git with an argument list, never a shell. Never throws.
            └─> ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
               ↳ This process's environment, less the variables named.
              └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**2. `FileChangesService.list`** — depth ≥ 8 · exported

```text
🚀 FileChangesService.list(args: ListFileChangesArguments): FileChanges [projects/common/processes/src/modules/snapshots/modules/file-changes/file-changes.service.ts:34]
   ↳ The base ref and the files changed since, a renamed one deleted and added. Refuses a head not checked out.
  └─> SnapshotsService.resolve({ base, head, workingDirectory, }: Omit<CompareArguments, "prefix">): Revisions [projects/common/processes/src/modules/snapshots/snapshots.service.ts:325]
     ↳ The commits to compare: the head's, and where it left the base.
    └─> SnapshotsService.resolveBase(…): { baseCommit: string; baseName: string; } [projects/common/processes/src/modules/snapshots/snapshots.service.ts:142]
       ↳ The base's name and commit: the one named, or origin's of that name.
      └─> SnapshotsService.resolveCommit(root: string, reference: string): string | undefined [projects/common/processes/src/modules/snapshots/snapshots.service.ts:162]
         ↳ The commit a ref names, if any. A leading `-` would read as an option.
        └─> SnapshotsService.findCommit(root: string, args: string[]): string | undefined [projects/common/processes/src/modules/snapshots/snapshots.service.ts:112]
           ↳ The commit git answers with, if any.
          └─> SnapshotsService.run({ args, directory, index }: GitArguments): ExecutionResult [projects/common/processes/src/modules/snapshots/snapshots.service.ts:174]
             ↳ Runs git with an argument list, never a shell. Never throws.
            └─> ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
               ↳ This process's environment, less the variables named.
              └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**3. `anonymous`** — depth ≥ 8 · orphan-root

```text
🚀 anonymous(…): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.utilities.ts:22]
  └─> NxExecutorService.runBatch(…): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:293]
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

<details>
<summary>51 more call stacks</summary>

**4. `ConfigurationInputsService.list`** — depth 7 · exported

```text
🚀 ConfigurationInputsService.list(…): ListedConfigurationInputs<Project> [projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:34]
   ↳ Each project's configurations and every file they import, however far.
  └─> ConfigurationInputsService.map(…)(…): { project: Project; sources: (TaskOutput | undefined)[]; } [projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:38]
    └─> ConfigurationInputsService.flatMap(…)(this: undefined, file: string): string[] [projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:42]
      └─> ConfigurationSourcesService.list(configurationPath: string): string[] [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:59]
         ↳ The configuration and every file it imports, however far, by absolute path.
        └─> ConfigurationSourcesService.readImports(file: string): string[] [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:32]
           ↳ The files one file imports, leaving out types and installed packages.
          └─> ConfigurationSourcesService.flatMap(…)(this: undefined, { groups }: RegExpExecArray): string[] [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:37]
            └─> ConfigurationSourcesService.filter(…)(real: string): boolean [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:50]
```

**5. `NxExecutorService.runBatch`** — depth ≥ 7 · exported

```text
🚀 NxExecutorService.runBatch(…): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:293]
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

**6. `SnapshotsService.prepare`** — depth ≥ 7 · exported

```text
🚀 SnapshotsService.prepare({ branch, workingDirectory }: PrepareArguments): void [projects/common/processes/src/modules/snapshots/snapshots.service.ts:306]
   ↳ Makes both sides ready to run: each a repository of its own, so its tools ignore the checkout around it, then the…
  └─> LinksService.link({ directory, root, workingDirectory }: LinkArguments): void [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:325]
     ↳ Links the packages installed for `workingDirectory` into the snapshot at `directory`, writing nothing in `root`.
    └─> LinksService.readManifests(snapshot: string, place: string): Manifest[] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:213]
       ↳ The manifests of the snapshot, shallowest first, as fixtures repeat names.
      └─> LinksService.map(…)(folder: string): Manifest [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:223]
        └─> LinksService.readManifest(snapshot: string, folder: string): Manifest [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:182]
           ↳ Reads a folder's `package.json`. A fixture's or template's may not parse.
          └─> LinksService.flatMap(…)(…): [string, unknown][] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:194]
            └─> LinksService.listEntries(value: unknown): [string, unknown][] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:152]
               ↳ A plain object's entries; nothing for any other value.
```

**7. `SnapshotsService.resolve`** — depth ≥ 7 · exported

```text
🚀 SnapshotsService.resolve({ base, head, workingDirectory, }: Omit<CompareArguments, "prefix">): Revisions [projects/common/processes/src/modules/snapshots/snapshots.service.ts:325]
   ↳ The commits to compare: the head's, and where it left the base.
  └─> SnapshotsService.resolveBase(…): { baseCommit: string; baseName: string; } [projects/common/processes/src/modules/snapshots/snapshots.service.ts:142]
     ↳ The base's name and commit: the one named, or origin's of that name.
    └─> SnapshotsService.resolveCommit(root: string, reference: string): string | undefined [projects/common/processes/src/modules/snapshots/snapshots.service.ts:162]
       ↳ The commit a ref names, if any. A leading `-` would read as an option.
      └─> SnapshotsService.findCommit(root: string, args: string[]): string | undefined [projects/common/processes/src/modules/snapshots/snapshots.service.ts:112]
         ↳ The commit git answers with, if any.
        └─> SnapshotsService.run({ args, directory, index }: GitArguments): ExecutionResult [projects/common/processes/src/modules/snapshots/snapshots.service.ts:174]
           ↳ Runs git with an argument list, never a shell. Never throws.
          └─> ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
             ↳ This process's environment, less the variables named.
            └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**8. `LinksService.link`** — depth ≥ 6 · exported

```text
🚀 LinksService.link({ directory, root, workingDirectory }: LinkArguments): void [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:325]
   ↳ Links the packages installed for `workingDirectory` into the snapshot at `directory`, writing nothing in `root`.
  └─> LinksService.readManifests(snapshot: string, place: string): Manifest[] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:213]
     ↳ The manifests of the snapshot, shallowest first, as fixtures repeat names.
    └─> LinksService.map(…)(folder: string): Manifest [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:223]
      └─> LinksService.readManifest(snapshot: string, folder: string): Manifest [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:182]
         ↳ Reads a folder's `package.json`. A fixture's or template's may not parse.
        └─> LinksService.flatMap(…)(…): [string, unknown][] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:194]
          └─> LinksService.listEntries(value: unknown): [string, unknown][] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:152]
             ↳ A plain object's entries; nothing for any other value.
```

**9. `ProjectMovesService.pairProjects`** — depth ≥ 6 · exported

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

**10. `FileMovesService.list`** — depth 6 · exported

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

**11. `SidesService.exchange`** — depth ≥ 6 · exported

```text
🚀 SidesService.exchange(…): Promise<ExchangeResults<Output>> [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:250]
   ↳ Runs a script for each side at once, exchanging JSON files with it.
  └─> SidesService.settle(results: SideResults, scrub: (text: string) => string): void [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:180]
     ↳ Passes both sides' logs on, then throws if either failed.
    └─> SidesFailedError.constructor(failures: SideFailure[]): SidesFailedError [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:95]
      └─> SidesFailedError.map(…)(failure: SideFailure): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:97]
        └─> SidesFailedError.describe([side, result]: SideFailure): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:103]
           ↳ One side's line of the failure message.
          └─> SidesFailedError.describeSignal(side: Side, signal: NodeJS.Signals, stderr: string): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:118]
             ↳ A killed side's line, with the end of what it logged.
```

**12. `WorkspaceProjectService.listCurrentProjects`** — depth ≥ 5 · exported

```text
🚀 WorkspaceProjectService.listCurrentProjects(workspaceRoot: string): Promise<string[]> [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:157]
   ↳ The folder of every project, asked of the daemon when one runs, as a plugin worker's own list is stale.
  └─> WorkspaceProjectService.findProjects({ files, workspaceRoot }: FindProjectsArguments): string[] [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:147]
     ↳ The folders of the matched manifests that are Nx projects.
    └─> WorkspaceProjectService.buildProjectCheck(workspaceRoot: string): (projectRoot: string) => boolean [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:45]
       ↳ Judges a folder as Nx does: by its `project.json`, or by a `package.json` that Nx's own plugin takes for a package of…
      └─> WorkspaceProjectService.loadFromNx(…): Functions [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:87]
         ↳ Nx's own functions, which no version of Nx promises to keep.
        └─> WorkspaceProjectService.locate(file: string): string [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:94]
```

**13. `WorkspaceProjectService.listProjects`** — depth ≥ 5 · exported

```text
🚀 WorkspaceProjectService.listProjects(workspaceRoot: string): string[] [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:176]
   ↳ The folder of every project, for a caller Nx hands no files.
  └─> WorkspaceProjectService.findProjects({ files, workspaceRoot }: FindProjectsArguments): string[] [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:147]
     ↳ The folders of the matched manifests that are Nx projects.
    └─> WorkspaceProjectService.buildProjectCheck(workspaceRoot: string): (projectRoot: string) => boolean [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:45]
       ↳ Judges a folder as Nx does: by its `project.json`, or by a `package.json` that Nx's own plugin takes for a package of…
      └─> WorkspaceProjectService.loadFromNx(…): Functions [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:87]
         ↳ Nx's own functions, which no version of Nx promises to keep.
        └─> WorkspaceProjectService.locate(file: string): string [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:94]
```

**14. `anonymous`** — depth ≥ 5 · orphan-root

```text
🚀 anonymous(options: Options, context: NxExecutorContext): Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.utilities.ts:35]
  └─> NxExecutorService.runProject(…): Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:326]
     ↳ Runs one project's task, when batching is off or a task stands alone.
    └─> NxExecutorService.run(command: Command, workspaceRoot: string): Promise<ExecutionResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193]
       ↳ Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`.
      └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
         ↳ Runs a command to completion without blocking. Never rejects.
        └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
           ↳ A child's folder, environment, deadline and three standard streams.
```

**15. `ConfigurationSourcesService.list`** — depth 4 · exported

```text
🚀 ConfigurationSourcesService.list(configurationPath: string): string[] [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:59]
   ↳ The configuration and every file it imports, however far, by absolute path.
  └─> ConfigurationSourcesService.readImports(file: string): string[] [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:32]
     ↳ The files one file imports, leaving out types and installed packages.
    └─> ConfigurationSourcesService.flatMap(…)(this: undefined, { groups }: RegExpExecArray): string[] [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:37]
      └─> ConfigurationSourcesService.filter(…)(real: string): boolean [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:50]
```

**16. `TaskOutputsService.listIgnored`** — depth 4 · exported

```text
🚀 TaskOutputsService.listIgnored(files: readonly string[], workspaceRoot: string): IgnoredFiles [projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:101]
   ↳ The files git or Nx ignores, all told from the workspace root.
  └─> TaskOutputsService.listIgnoredByGit(files: readonly string[], workspaceRoot: string): IgnoredFiles [projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:61]
     ↳ The files git ignores, asked at once: every one when it cannot say, as outside a repository, where Nx still heeds a…
    └─> ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
       ↳ This process's environment, less the variables named.
      └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**17. `NxExecutorService.holdersOfFindings`** — depth 4 · exported

```text
🚀 NxExecutorService.holdersOfFindings(…): ReadonlySet<string> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:245]
   ↳ The roots holding a file that a finding names, as its pattern's first group.
  └─> NxExecutorService.holdersOf(files: readonly string[], roots: readonly string[]): ReadonlySet<string> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:229]
     ↳ Every root whose directory holds a file, so a nested project's parent too.
    └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
       ↳ The roots whose directory holds a file, matched on whole path segments.
      └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**18. `NxExecutorService.runProject`** — depth ≥ 4 · exported

```text
🚀 NxExecutorService.runProject(…): Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:326]
   ↳ Runs one project's task, when batching is off or a task stands alone.
  └─> NxExecutorService.run(command: Command, workspaceRoot: string): Promise<ExecutionResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193]
     ↳ Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`.
    └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
       ↳ Runs a command to completion without blocking. Never rejects.
      └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
         ↳ A child's folder, environment, deadline and three standard streams.
```

**19. `WorkspaceProjectService.find`** — depth ≥ 4 · exported

```text
🚀 WorkspaceProjectService.find(…): string | undefined [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:123]
   ↳ The deepest project holding the workspace configuration, `.` for the root's, if one does.
  └─> WorkspaceProjectService.buildProjectCheck(workspaceRoot: string): (projectRoot: string) => boolean [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:45]
     ↳ Judges a folder as Nx does: by its `project.json`, or by a `package.json` that Nx's own plugin takes for a package of…
    └─> WorkspaceProjectService.loadFromNx(…): Functions [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:87]
       ↳ Nx's own functions, which no version of Nx promises to keep.
      └─> WorkspaceProjectService.locate(file: string): string [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:94]
```

**20. `WorkspaceProjectService.findProjects`** — depth ≥ 4 · exported

```text
🚀 WorkspaceProjectService.findProjects({ files, workspaceRoot }: FindProjectsArguments): string[] [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:147]
   ↳ The folders of the matched manifests that are Nx projects.
  └─> WorkspaceProjectService.buildProjectCheck(workspaceRoot: string): (projectRoot: string) => boolean [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:45]
     ↳ Judges a folder as Nx does: by its `project.json`, or by a `package.json` that Nx's own plugin takes for a package of…
    └─> WorkspaceProjectService.loadFromNx(…): Functions [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:87]
       ↳ Nx's own functions, which no version of Nx promises to keep.
      └─> WorkspaceProjectService.locate(file: string): string [projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:94]
```

**21. `SnapshotsService.git`** — depth 4 · exported

```text
🚀 SnapshotsService.git(args: GitArguments): string [projects/common/processes/src/modules/snapshots/snapshots.service.ts:257]
   ↳ Runs git and returns what it printed, throwing unless it exits 0.
  └─> SnapshotsService.run({ args, directory, index }: GitArguments): ExecutionResult [projects/common/processes/src/modules/snapshots/snapshots.service.ts:174]
     ↳ Runs git with an argument list, never a shell. Never throws.
    └─> ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
       ↳ This process's environment, less the variables named.
      └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**22. `ExecutionService.executeAsyncOrThrow`** — depth 3 · exported

```text
🚀 ExecutionService.executeAsyncOrThrow(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:359]
   ↳ Runs a command without blocking, and rejects unless it exits 0.
  └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
     ↳ Runs a command to completion without blocking. Never rejects.
    └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
       ↳ A child's folder, environment, deadline and three standard streams.
```

**23. `GitService.setGlobalConfig`** — depth 3 · exported

```text
🚀 GitService.setGlobalConfig(name: string, value: string): void [projects/common/processes/src/modules/git/git.service.ts:39]
   ↳ Sets a global Git setting, streaming what Git prints, and throws when it fails.
  └─> ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:371]
     ↳ Runs a command and throws unless it exits 0, as `set -e` would.
    └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
       ↳ Runs a command to completion, returning its output and exit code.
```

**24. `GithubService.upsertComment`** — depth 3 · exported

```text
🚀 GithubService.upsertComment({ body, ...wanted }: UpsertCommentArguments): ExecutionResult [projects/common/processes/src/modules/github/github.service.ts:84]
   ↳ Updates the comment `findComment` finds, else creates one. A failed write is returned.
  └─> GithubService.findComment({ author, marker, pullRequest, }: FindCommentArguments): number | undefined [projects/common/processes/src/modules/github/github.service.ts:48]
     ↳ Returns the id of the author's oldest comment starting with `marker`.
    └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
       ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**25. `NxExecutorService.holdersOf`** — depth 3 · exported

```text
🚀 NxExecutorService.holdersOf(files: readonly string[], roots: readonly string[]): ReadonlySet<string> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:229]
   ↳ Every root whose directory holds a file, so a nested project's parent too.
  └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
     ↳ The roots whose directory holds a file, matched on whole path segments.
    └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**26. `NxExecutorService.ownersOf`** — depth 3 · exported

```text
🚀 NxExecutorService.ownersOf(files: readonly string[], roots: readonly string[]): NxOwnedFiles [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:259]
   ↳ The deepest root holding each file, so a nested project's parent is not charged.
  └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
     ↳ The roots whose directory holds a file, matched on whole path segments.
    └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**27. `NxService.listAffected`** — depth 3 · exported

```text
🚀 NxService.listAffected({ base, head, target, }: AffectedArguments): AffectedProject[] [projects/common/processes/src/modules/nx/nx.service.ts:65]
   ↳ Names, sorted, the projects `nx affected` would run `target` for.
  └─> NxService.run(args: readonly string[], options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/nx/nx.service.ts:110]
     ↳ Runs the workspace's installed `nx`, with the arguments after `nx`.
    └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
       ↳ Runs a command to completion, returning its output and exit code.
```

**28. `ScratchService.create`** — depth ≥ 3 · exported

```text
🚀 ScratchService.create(prefix: string): string [projects/common/processes/src/modules/snapshots/modules/scratch/scratch.service.ts:77]
   ↳ Makes a temporary folder named from `prefix`, after clearing leftovers.
  └─> ScratchService.removeLeftovers(temporary: string, prefix: string): void [projects/common/processes/src/modules/snapshots/modules/scratch/scratch.service.ts:54]
     ↳ Removes what interrupted runs left: Ctrl-C ends a run before its `finally`.
    └─> ScratchService.removeLeftover(folder: string): void [projects/common/processes/src/modules/snapshots/modules/scratch/scratch.service.ts:38]
       ↳ Removes a leftover folder. A link or a younger one stays.
```

**29. `ProjectMovesService.findHolder`** — depth 3 · exported

```text
🚀 ProjectMovesService.findHolder(…): string | undefined [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:86]
   ↳ The deepest of the folders a file is in: its own project's.
  └─> ProjectMovesService.toSorted(…)(first: string, second: string): number [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:96]
    └─> depthOf(folder: string): number [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.constants.ts:21]
       ↳ Orders the folders above one file; `.` is above them all.
```

**30. `SupervisorService.detach`** — depth 3 · exported

```text
🚀 SupervisorService.detach(command: Command): void [projects/common/processes/src/modules/supervisor/supervisor.service.ts:33]
   ↳ Starts a command that keeps running after this process, and returns without waiting for it.
  └─> ExecutionService.startDetached(command: Command): void [projects/common/processes/src/modules/execution/execution.service.ts:421]
     ↳ Starts a command that outlives this process, without waiting. Never throws: a command that never starts goes unreported.
    └─> ExecutionService.on(…)(): void [projects/common/processes/src/modules/execution/execution.service.ts:430]
```

**31. `ExecutionService.executeAsync`** — depth 2 · exported

```text
🚀 ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
   ↳ Runs a command to completion without blocking. Never rejects.
  └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
     ↳ A child's folder, environment, deadline and three standard streams.
```

**32. `ExecutionService.executeOrThrow`** — depth 2 · exported

```text
🚀 ExecutionService.executeOrThrow(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:371]
   ↳ Runs a command and throws unless it exits 0, as `set -e` would.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**33. `ExecutionService.readEnvironmentWithout`** — depth 2 · exported

```text
🚀 ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
   ↳ This process's environment, less the variables named.
  └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**34. `ExecutionService.startDetached`** — depth 2 · exported

```text
🚀 ExecutionService.startDetached(command: Command): void [projects/common/processes/src/modules/execution/execution.service.ts:421]
   ↳ Starts a command that outlives this process, without waiting. Never throws: a command that never starts goes unreported.
  └─> ExecutionService.on(…)(): void [projects/common/processes/src/modules/execution/execution.service.ts:430]
```

**35. `GitService.getConfig`** — depth 2 · exported

```text
🚀 GitService.getConfig(name: string, options?: { global?: boolean; }): string | undefined [projects/common/processes/src/modules/git/git.service.ts:24]
   ↳ Reads one Git setting.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**36. `GithubService.downloadRunArtifact`** — depth 2 · exported

```text
🚀 GithubService.downloadRunArtifact(runId: string, name: string, directory: string): ExecutionResult [projects/common/processes/src/modules/github/github.service.ts:29]
   ↳ Downloads the named artifact of a workflow run into `directory`.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**37. `GithubService.findComment`** — depth 2 · exported

```text
🚀 GithubService.findComment({ author, marker, pullRequest, }: FindCommentArguments): number | undefined [projects/common/processes/src/modules/github/github.service.ts:48]
   ↳ Returns the id of the author's oldest comment starting with `marker`.
  └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
     ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**38. `HelmService.lint`** — depth 2 · exported

```text
🚀 HelmService.lint(chartArguments: readonly string[]): ExecutionResult [projects/common/processes/src/modules/helm/helm.service.ts:23]
   ↳ Lints a chart strictly, streaming what Helm prints.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**39. `HelmService.template`** — depth 2 · exported

```text
🚀 HelmService.template(…): ExecutionResult [projects/common/processes/src/modules/helm/helm.service.ts:33]
   ↳ Templates a release into `file`.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**40. `TaskOutputsService.canRestore`** — depth 2 · exported

```text
🚀 TaskOutputsService.canRestore(…): boolean [projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:91]
   ↳ Whether Nx can cache a task writing these: it sees every one, so it restores none over a newer copy.
  └─> TaskOutputsService.every(…)(output: TaskOutput | undefined): boolean [projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:96]
```

**41. `TaskOutputsService.toOutput`** — depth 2 · exported

```text
🚀 TaskOutputsService.toOutput(…): TaskOutput | undefined [projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:118]
   ↳ A file as an output of its project, else of the workspace; undefined outside both, where Nx restores nothing.
  └─> TaskOutputsService.from(root: string): string [projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:123]
```

**42. `createBatchExecutor`** — depth 2 · exported

```text
🚀 createBatchExecutor(…): (taskGraph: { readonly tasks: Readonly<Record<string, { readonly target: { readonly project: string; }; }>>; }, options: Readonly<Record<string, Options>>, overrides: Options, context: NxExecutorContext) => Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.utilities.ts:17]
   ↳ The executor Nx calls for every task of a tool it batched.
  └─> NxExecutorService.constructor(execution: ExecutionService): NxExecutorService [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:31]
```

**43. `createProjectExecutor`** — depth 2 · exported

```text
🚀 createProjectExecutor(…): (options: Options, context: NxExecutorContext) => Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.utilities.ts:27]
   ↳ The executor Nx calls for one project, when batching is off or a task stands alone.
  └─> NxExecutorService.constructor(execution: ExecutionService): NxExecutorService [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:31]
```

**44. `NxService.graph`** — depth 2 · exported

```text
🚀 NxService.graph(file: string): void [projects/common/processes/src/modules/nx/nx.service.ts:57]
   ↳ Writes the project graph to `file`.
  └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
     ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**45. `NxService.run`** — depth 2 · exported

```text
🚀 NxService.run(args: readonly string[], options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/nx/nx.service.ts:110]
   ↳ Runs the workspace's installed `nx`, with the arguments after `nx`.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**46. `NxService.showProjects`** — depth 2 · exported

```text
🚀 NxService.showProjects(patterns: string): string[] [projects/common/processes/src/modules/nx/nx.service.ts:118]
   ↳ Names the projects matching a comma-separated pattern list.
  └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:393]
     ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**47. `ComparisonDeliveryService.deliver`** — depth 2 · exported

```text
🚀 ComparisonDeliveryService.deliver(args: DeliverReportArguments): Promise<void> [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:91]
   ↳ Writes or prints what changed, saying so when nothing did.
  └─> ComparisonDeliveryService.refuseReportOverLimit(markdown: string | undefined, maximumCharacters: number | undefined): string [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:63]
     ↳ The text to publish: the renderer gives none when the limit holds none of it.
```

**48. `ComparisonDeliveryService.deliverNothing`** — depth 2 · exported

```text
🚀 ComparisonDeliveryService.deliverNothing(destination: ComparisonDestination): Promise<void> [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:103]
   ↳ Says no project is affected, leaving any report file empty.
  └─> ComparisonDeliveryService.write(report: string, output: string | undefined): Promise<void> [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:77]
     ↳ Writes a report to the output file, or else prints it.
```

**49. `ComparisonDeliveryService.readDestination`** — depth 2 · exported

```text
🚀 ComparisonDeliveryService.readDestination(args: ReadDestinationArguments): ComparisonDestination [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:111]
   ↳ Checks a destination, so that a run fails before it compares anything.
  └─> ComparisonDeliveryService.refuseMissingOutputFolder(output: string | undefined): void [projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:49]
     ↳ Refuses a report file in a folder that does not exist, before comparing.
```

**50. `EntriesService.readEntry`** — depth 2 · exported

```text
🚀 EntriesService.readEntry(directory: string, filePath: string): Buffer | string | undefined [projects/common/processes/src/modules/snapshots/modules/entries/entries.service.ts:43]
   ↳ What a side holds at a path: a file's bytes, or `link to` where a link points, never followed.
  └─> EntriesService.readTarget(location: string): string | undefined [projects/common/processes/src/modules/snapshots/modules/entries/entries.service.ts:29]
     ↳ Where a link points; `undefined` for anything else.
```

**51. `ProjectMovesService.listRenames`** — depth 2 · exported

```text
🚀 ProjectMovesService.listRenames(branch: Branch, workingDirectory: string): Map<string, string> [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:101]
   ↳ Git's renames, from the path before to the path after.
  └─> ProjectMovesService.pathsFrom({ root }: Branch, workingDirectory: string): (location: string) => string [projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:161]
     ↳ Writes a path of the repository from one of its folders.
```

**52. `SidesService.readSides`** — depth ≥ 2 · exported

```text
🚀 SidesService.readSides(…): Record<Side, Value> [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:295]
   ↳ What each side measured, or one error naming every side that could not.
  └─> SidesService.forEachSide(…)(side: Side): Value | undefined [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:300]
```

**53. `SupervisorService.sequence`** — depth 2 · exported

```text
🚀 SupervisorService.sequence(commands: readonly Command[], options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/supervisor/supervisor.service.ts:41]
   ↳ Runs commands in order, stopping at the first that fails.
  └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
     ↳ Runs a command to completion, returning its output and exit code.
```

**54. `SupervisorService.wait`** — depth 2 · exported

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
| `LinksService.resolveDependency` | 7 | `LinksService.isInside`, `LinksService.resolveTarget`, `LinksService.findInstalled`, `LinksService.satisfies`, `LinksService.readManifest`, `LinksService.map(…)`, `LinksService.filter(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:229` |
| `LinksService.link` | 7 | `LinksService.findHosts`, `LinksService.isInside`, `LinksService.readManifests`, `LinksService.createLink`, `LinksService.resolveDependency`, `LinksService.listInstalled`, `LinksService.resolveTarget` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:325` |

<details>
<summary>119 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ProjectMovesService.pairProjects` | 7 | `ProjectMovesService.listProjects`, `ProjectMovesService.listFileMoves`, `ProjectMovesService.pathsFrom`, `ProjectMovesService.toSorted(…)`, `ProjectMovesService.filter(…)`, `ProjectMovesService.flatMap(…)`, `ProjectMovesService.some(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:115` |
| `SidesService.exchange` | 7 | `ScratchService.create`, `SidesService.withoutFolder`, `SidesService.writeRequests`, `SidesService.spawn`, `SidesService.startOf`, `SidesService.settle`, `SidesService.readOutputs` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:250` |
| `NxExecutorService.judgeGroup` | 6 | `NxExecutorService.map(…)`, `NxExecutorService.run`, `NxExecutorService.commandOf`, `NxExecutorService.allTasks`, `NxExecutorService.chargedRoots`, `NxExecutorService.explain` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:140` |
| `NxService.listAffected` | 6 | `ExecutionService.requireSuccess`, `NxService.run`, `NxService.map(…)`, `NxService.filter(…)`, `NxService.toSorted(…)`, `NxService.map(…)` | `projects/common/processes/src/modules/nx/nx.service.ts:65` |
| `SnapshotsService.open` | 6 | `SnapshotsService.resolve`, `ScratchService.create`, `SnapshotsService.writeWorkingTree`, `SnapshotsService.diff`, `SnapshotsService.flatMap(…)`, `SnapshotsService.writeSnapshot` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:267` |
| `SnapshotsService.resolve` | 6 | `SnapshotsService.findRoot`, `SnapshotsService.resolveBase`, `SnapshotsService.resolveCommit`, `UnknownRevisionError.constructor`, `SnapshotsService.findCommit`, `NoSharedCommitError.constructor` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:325` |
| `FileMovesService.list` | 6 | `ProjectMovesService.pathsFrom`, `ProjectMovesService.listRenames`, `FileMovesService.map(…)`, `FileMovesService.listTaken`, `FileMovesService.map(…)`, `FileMovesService.followProject` | `projects/common/processes/src/modules/snapshots/modules/file-moves/file-moves.service.ts:66` |
| `NxExecutorService.fixGroup` | 5 | `NxExecutorService.map(…)`, `NxExecutorService.run`, `NxExecutorService.commandOf`, `NxExecutorService.allTasks`, `NxExecutorService.runAlone` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:80` |
| `GithubService.findComment` | 4 | `ExecutionService.requireSuccess`, `ExecutionService.execute`, `GithubService.filter(…)`, `GithubService.map(…)` | `projects/common/processes/src/modules/github/github.service.ts:48` |
| `ConfigurationInputsService.list` | 4 | `ConfigurationInputsService.map(…)`, `TaskOutputsService.listIgnored`, `ConfigurationInputsService.flatMap(…)`, `ConfigurationInputsService.map(…)` | `projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:34` |
| `NxExecutorService.runBatch` | 4 | `NxExecutorService.groupTasks`, `NxExecutorService.fixGroup`, `NxExecutorService.judgeGroup`, `NxExecutorService.printFailures` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:293` |
| `LinksService.findHosts` | 4 | `LinksService.listAncestors`, `LinksService.filter(…)`, `NotInstalledError.constructor`, `LinksService.some(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:104` |
| `LinksService.readManifests` | 4 | `LinksService.findFolders`, `LinksService.map(…)`, `LinksService.toSorted(…)`, `LinksService.filter(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:213` |
| `FileChangesService.list` | 4 | `SnapshotsService.resolve`, `SnapshotsService.git`, `HeadNotCheckedOutError.constructor`, `FileChangesService.filter(…)` | `projects/common/processes/src/modules/snapshots/modules/file-changes/file-changes.service.ts:34` |
| `ProjectMovesService.listFileMoves` | 4 | `ProjectMovesService.map(…)`, `ProjectMovesService.map(…)`, `ProjectMovesService.map(…)`, `ProjectMovesService.map(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:40` |
| `ExecutionService.executeAsyncOrThrow` | 3 | `ExecutionService.executeAsync`, `ExecutionService.requireSuccess`, `ExecutionService.commandLine` | `projects/common/processes/src/modules/execution/execution.service.ts:359` |
| `ExecutionService.executeOrThrow` | 3 | `ExecutionService.execute`, `ExecutionService.requireSuccess`, `ExecutionService.commandLine` | `projects/common/processes/src/modules/execution/execution.service.ts:371` |
| `TaskOutputsService.listIgnoredByGit` | 3 | `ExecutionService.execute`, `ExecutionService.readEnvironmentWithout`, `TaskOutputsService.filter(…)` | `projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:61` |
| `ConfigurationInputsService.map(…)` | 3 | `ConfigurationInputsService.map(…)`, `ConfigurationInputsService.flatMap(…)`, `ConfigurationInputsService.filter(…)` | `projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:38` |
| `NxExecutorService.runProject` | 3 | `NxExecutorService.run`, `NxExecutorService.commandOf`, `NxExecutorService.wantsFix` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:326` |
| `WorkspaceProjectService.loadFromNx` | 3 | `WorkspaceProjectService.locate`, `WorkspaceProjectService.every(…)`, `NxFunctionsMissingError.constructor` | `projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:87` |
| `WorkspaceProjectService.find` | 3 | `ConfigurationFileMissingError.constructor`, `WorkspaceProjectService.climbToProject`, `WorkspaceProjectService.buildProjectCheck` | `projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:123` |
| `NxService.graph` | 3 | `ExecutionService.requireSuccess`, `ExecutionService.execute`, `NxService.commandOf` | `projects/common/processes/src/modules/nx/nx.service.ts:57` |
| `NxService.showProjects` | 3 | `ExecutionService.requireSuccess`, `ExecutionService.execute`, `NxService.commandOf` | `projects/common/processes/src/modules/nx/nx.service.ts:118` |
| `LinksService.findInstalled` | 3 | `LinksService.find(…)`, `LinksService.map(…)`, `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:123` |
| `LinksService.readManifest` | 3 | `LinksService.listEntries`, `LinksService.flatMap(…)`, `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:182` |
| `SnapshotsService.diff` | 3 | `SnapshotsService.git`, `SnapshotsService.addFile`, `SnapshotsService.countEdits` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:93` |
| `SnapshotsService.findRoot` | 3 | `SnapshotsService.run`, `NotARepositoryError.constructor`, `ExecutionService.requireSuccess` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:122` |
| `SnapshotsService.writeSnapshot` | 3 | `SnapshotsService.git`, `SnapshotsService.map(…)`, `SnapshotsService.filter(…)` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:197` |
| `ProjectMovesService.findHolder` | 3 | `ProjectMovesService.toSorted(…)`, `ProjectMovesService.filter(…)`, `ProjectMovesService.filter(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:86` |
| `SidesService.readOutputs` | 3 | `SidesService.forEachSide(…)`, `SidesService.forEachSide`, `SideOutputError.constructor` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:144` |
| `SidesService.readSides` | 3 | `SidesService.forEachSide(…)`, `SidesService.forEachSide`, `UnmeasuredSideError.constructor` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:295` |
| `GithubService.upsertComment` | 2 | `GithubService.findComment`, `ExecutionService.execute` | `projects/common/processes/src/modules/github/github.service.ts:84` |
| `TaskOutputsService.listIgnored` | 2 | `TaskOutputsService.listIgnoredByGit`, `TaskOutputsService.filter(…)` | `projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:101` |
| `ConfigurationInputsService.map(…)` | 2 | `ConfigurationInputsService.flatMap(…)`, `TaskOutputsService.canRestore` | `projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:61` |
| `NxExecutorService.groupTasks` | 2 | `NxExecutorService.wantsFix`, `NxExecutorService.commandOf` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:108` |
| `NxExecutorService.run` | 2 | `ExecutionService.executeAsync`, `ExecutionService.stderrOf` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193` |
| `NxExecutorService.runAlone` | 2 | `NxExecutorService.run`, `NxExecutorService.commandOf` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:205` |
| `NxExecutorService.holdersOfFindings` | 2 | `NxExecutorService.holdersOf`, `NxExecutorService.from(…)` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:245` |
| `NxExecutorService.ownersOf` | 2 | `NxExecutorService.toSorted(…)`, `NxExecutorService.rootsHolding` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:259` |
| `createBatchExecutor` | 2 | `NxExecutorService.constructor`, `ExecutionService.constructor` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.utilities.ts:17` |
| `createProjectExecutor` | 2 | `NxExecutorService.constructor`, `ExecutionService.constructor` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.utilities.ts:27` |
| `WorkspaceProjectService.findProjects` | 2 | `WorkspaceProjectService.map(…)`, `WorkspaceProjectService.buildProjectCheck` | `projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:147` |
| `WorkspaceProjectService.listCurrentProjects` | 2 | `WorkspaceProjectService.loadFromNx`, `WorkspaceProjectService.findProjects` | `projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:157` |
| `WorkspaceProjectService.listProjects` | 2 | `WorkspaceProjectService.loadFromNx`, `WorkspaceProjectService.findProjects` | `projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:176` |
| `NxService.run` | 2 | `ExecutionService.execute`, `NxService.commandOf` | `projects/common/processes/src/modules/nx/nx.service.ts:110` |
| `ComparisonDeliveryService.deliver` | 2 | `ComparisonDeliveryService.refuseReportOverLimit`, `ComparisonDeliveryService.write` | `projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:91` |
| `ComparisonDeliveryService.readDestination` | 2 | `ComparisonDeliveryService.refuseMissingOutputFolder`, `ComparisonDeliveryService.readMaximumCharacters` | `projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:111` |
| `ScratchService.create` | 2 | `InvalidPrefixError.constructor`, `ScratchService.removeLeftovers` | `projects/common/processes/src/modules/snapshots/modules/scratch/scratch.service.ts:77` |
| `SnapshotsService.findCommit` | 2 | `SnapshotsService.run`, `ExecutionService.requireSuccess` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:112` |
| `SnapshotsService.resolveBase` | 2 | `SnapshotsService.resolveCommit`, `UnknownRevisionError.constructor` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:142` |
| `SnapshotsService.run` | 2 | `ExecutionService.readEnvironmentWithout`, `ExecutionService.execute` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:174` |
| `SnapshotsService.git` | 2 | `ExecutionService.requireSuccess`, `SnapshotsService.run` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:257` |
| `SnapshotsService.prepare` | 2 | `SnapshotsService.git`, `LinksService.link` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:306` |
| `ProjectMovesService.listProjects` | 2 | `ProjectMovesService.map(…)`, `ProjectMovesService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:60` |
| `ProjectMovesService.listRenames` | 2 | `ProjectMovesService.pathsFrom`, `ProjectMovesService.map(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:101` |
| `ProjectMovesService.flatMap(…)` | 2 | `ProjectMovesService.filter(…)`, `ProjectMovesService.map(…)` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:125` |
| `ProjectMovesService.map(…)` | 2 | `ProjectMovesService.filter(…)`, `likenessOf` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:128` |
| `FileMovesService.flatMap(…)` | 2 | `ProjectMovesService.findHolder`, `ProjectMovesService.findFolderBefore` | `projects/common/processes/src/modules/snapshots/modules/file-moves/file-moves.service.ts:48` |
| `SidesService.childFlags` | 2 | `SidesService.replaceAll(…)`, `SidesService.heapFlag` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:66` |
| `SidesService.settle` | 2 | `SidesService.leftOut`, `SidesFailedError.constructor` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:180` |
| `SidesService.startOf` | 2 | `ExecutionService.readEnvironmentWithout`, `SidesService.commandFor` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:265` |
| `ExecutionService.readEnvironmentWithout` | 1 | `ExecutionService.filter(…)` | `projects/common/processes/src/modules/execution/execution.service.ts:383` |
| `ExecutionService.startDetached` | 1 | `ExecutionService.on(…)` | `projects/common/processes/src/modules/execution/execution.service.ts:421` |
| `GitService.getConfig` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/git/git.service.ts:24` |
| `GitService.setGlobalConfig` | 1 | `ExecutionService.executeOrThrow` | `projects/common/processes/src/modules/git/git.service.ts:39` |
| `GithubService.downloadRunArtifact` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/github/github.service.ts:29` |
| `HelmService.lint` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/helm/helm.service.ts:23` |
| `HelmService.template` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/helm/helm.service.ts:33` |
| `ConfigurationSourcesService.readImports` | 1 | `ConfigurationSourcesService.flatMap(…)` | `projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:32` |
| `ConfigurationSourcesService.flatMap(…)` | 1 | `ConfigurationSourcesService.filter(…)` | `projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:37` |
| `ConfigurationSourcesService.list` | 1 | `ConfigurationSourcesService.readImports` | `projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:59` |
| `TaskOutputsService.isIgnoredByNx` | 1 | `TaskOutputsService.some(…)` | `projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:39` |
| `TaskOutputsService.canRestore` | 1 | `TaskOutputsService.every(…)` | `projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:91` |
| `TaskOutputsService.filter(…)` | 1 | `TaskOutputsService.isIgnoredByNx` | `projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:109` |
| `TaskOutputsService.toOutput` | 1 | `TaskOutputsService.from` | `projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:118` |
| `ConfigurationInputsService.flatMap(…)` | 1 | `ConfigurationSourcesService.list` | `projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:42` |
| `ConfigurationInputsService.map(…)` | 1 | `TaskOutputsService.toOutput` | `projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:43` |
| `ConfigurationInputsService.flatMap(…)` | 1 | `ConfigurationInputsService.flatMap(…)` | `projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:52` |
| `NxExecutorService.allTasks` | 1 | `NxExecutorService.map(…)` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:40` |
| `NxExecutorService.explain` | 1 | `NxExecutorService.runAlone` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:65` |
| `NxExecutorService.rootsHolding` | 1 | `NxExecutorService.filter(…)` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186` |
| `NxExecutorService.holdersOf` | 1 | `NxExecutorService.rootsHolding` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:229` |
| `anonymous` | 1 | `NxExecutorService.runBatch` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.utilities.ts:22` |
| `anonymous` | 1 | `NxExecutorService.runProject` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.utilities.ts:35` |
| `WorkspaceProjectService.buildProjectCheck` | 1 | `WorkspaceProjectService.loadFromNx` | `projects/common/processes/src/modules/nx/modules/workspace-project/workspace-project.service.ts:45` |
| `ComparisonDeliveryService.deliverNothing` | 1 | `ComparisonDeliveryService.write` | `projects/common/processes/src/modules/snapshots/modules/comparison-delivery/comparison-delivery.service.ts:103` |
| `EntriesService.readEntry` | 1 | `EntriesService.readTarget` | `projects/common/processes/src/modules/snapshots/modules/entries/entries.service.ts:43` |
| `LinksService.createLink` | 1 | `LinksService.createFolder` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:65` |
| `LinksService.findFolders` | 1 | `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:86` |
| `LinksService.flatMap(…)` | 1 | `LinksService.findFolders` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:91` |
| `LinksService.filter(…)` | 1 | `LinksService.listInstalled` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:108` |
| `LinksService.flatMap(…)` | 1 | `LinksService.map(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:128` |
| `LinksService.map(…)` | 1 | `LinksService.resolveTarget` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:133` |
| `LinksService.listInstalled` | 1 | `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:159` |
| `LinksService.flatMap(…)` | 1 | `LinksService.listInstalled` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:165` |
| `LinksService.flatMap(…)` | 1 | `LinksService.listEntries` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:194` |
| `LinksService.map(…)` | 1 | `LinksService.readManifest` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:223` |
| `LinksService.filter(…)` | 1 | `LinksService.satisfies` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:269` |
| `LinksService.resolveTarget` | 1 | `LinksService.isInside` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:282` |
| `ScratchService.removeLeftovers` | 1 | `ScratchService.removeLeftover` | `projects/common/processes/src/modules/snapshots/modules/scratch/scratch.service.ts:54` |
| `SnapshotsService.resolveCommit` | 1 | `SnapshotsService.findCommit` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:162` |
| `SnapshotsService.writeWorkingTree` | 1 | `SnapshotsService.git` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:227` |
| `ProjectMovesService.map(…)` | 1 | `ProjectMovesService.findHolder` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:50` |
| `ProjectMovesService.map(…)` | 1 | `ProjectMovesService.readName` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:65` |
| `ProjectMovesService.toSorted(…)` | 1 | `depthOf` | `projects/common/processes/src/modules/snapshots/modules/project-moves/project-moves.service.ts:96` |
| `FileMovesService.followProject` | 1 | `ProjectMovesService.findHolder` | `projects/common/processes/src/modules/snapshots/modules/file-moves/file-moves.service.ts:26` |
| `FileMovesService.listTaken` | 1 | `FileMovesService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/file-moves/file-moves.service.ts:41` |
| `SideOutputError.constructor` | 1 | `SideOutputError.map(…)` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:72` |
| `SidesFailedError.constructor` | 1 | `SidesFailedError.map(…)` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:95` |
| `SidesFailedError.map(…)` | 1 | `SidesFailedError.describe` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:97` |
| `SidesFailedError.describe` | 1 | `SidesFailedError.describeSignal` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:103` |
| `SidesService.commandFor` | 1 | `SidesService.childFlags` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:103` |
| `SidesService.spawn` | 1 | `SidesService.run` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:205` |
| `SidesService.run` | 1 | `ExecutionService.executeAsync` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:208` |
| `SidesService.writeRequests` | 1 | `SideRequestError.constructor` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:231` |
| `SupervisorService.detach` | 1 | `ExecutionService.startDetached` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:33` |
| `SupervisorService.sequence` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:41` |
| `SupervisorService.wait` | 1 | `SupervisorService.anonymous` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:85` |

</details>
<!-- callidescope:end -->
