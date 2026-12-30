<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/processes`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 130 |
| Files | 45 |
| Calls traced | 170 |
| Call stacks | 5 |
| Deepest stack | 6 |
| Stacks through recursion | 0 |
| Unfollowable calls | 9 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `LinksService.link`** — depth ≥ 6 · orphan-root

```text
🚀 LinksService.link({ directory, root }: LinkArguments): void [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:299]
   ↳ Links the packages `root` installed into the snapshot at `directory`, writing nothing in `root`.
  └─> LinksService.readManifests(snapshot: string): Manifest[] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:251]
     ↳ The snapshot's packages, shallowest first, as fixtures repeat names.
    └─> LinksService.map(…)(folder: string): Manifest [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:259]
      └─> LinksService.readManifest(snapshot: string, folder: string): Manifest [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:221]
         ↳ Reads a folder's `package.json`. A fixture's or template's may not parse.
        └─> LinksService.flatMap(…)(…): [string, unknown][] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:234]
          └─> LinksService.listEntries(value: unknown): [string, unknown][] [projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:192]
             ↳ A plain object's entries; nothing for any other value.
```

**2. `GithubService.upsertComment`** — depth 3 · orphan-root

```text
🚀 GithubService.upsertComment({ body, ...wanted }: UpsertCommentArguments): ExecutionResult [projects/common/processes/src/modules/github/github.service.ts:84]
   ↳ Updates the comment `findComment` finds, else creates one. A failed write is returned.
  └─> GithubService.findComment({ author, marker, pullRequest, }: FindCommentArguments): number | undefined [projects/common/processes/src/modules/github/github.service.ts:48]
     ↳ Returns the id of the author's oldest comment starting with `marker`.
    └─> ExecutionService.requireSuccess(result: ExecutionResult, line: string): string [projects/common/processes/src/modules/execution/execution.service.ts:375]
       ↳ Returns a finished process's stdout, or throws naming the failed command, as `set -e` did in the shell scripts these…
```

**3. `NxService.listAffected`** — depth 3 · orphan-root

```text
🚀 NxService.listAffected({ base, head, target, }: AffectedArguments): AffectedProject[] [projects/common/processes/src/modules/nx/nx.service.ts:41]
   ↳ Names, sorted, the projects `nx affected` would run `target` for.
  └─> NxService.run(args: readonly string[], options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/nx/nx.service.ts:86]
     ↳ Runs `nx` through `pnpm exec`, with the arguments after `nx`.
    └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:197]
       ↳ Runs a command to completion, returning its output and exit code.
```

<details>
<summary>2 more call stacks</summary>

**4. `SidesService.anonymous`** — depth 3 · orphan-root

```text
🚀 SidesService.anonymous(): Promise<ExecutionResult> [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:37]
  └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:292]
     ↳ Runs a command to completion without blocking. Never rejects.
    └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:124]
       ↳ A child's folder, environment, deadline and three standard streams.
```

**5. `SidesService.run`** — depth ≥ 3 · orphan-root

```text
🚀 SidesService.run(sides: RunArguments): Promise<SideResults> [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:50]
   ↳ Waits for both commands to end, so the snapshots are then safe to remove.
  └─> SidesFailedError.constructor(failures: [side: string, result: ExecutionResult][]): SidesFailedError [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:11]
    └─> SidesFailedError.map(…)(…): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:14]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ExecutionService.executeAsync` | 7 | `ExecutionService.resolveSpawnOptions`, `ExecutionService.on(…)`, `ExecutionService.drain`, `ExecutionService.feed`, `ExecutionService.buildResult`, `ExecutionService.settle`, `ExecutionService.describeThrown` | `projects/common/processes/src/modules/execution/execution.service.ts:292` |
| `NxExecutorService.chargedRoots` | 7 | `DependencyCruiserService.chargedRoots`, `KnipService.chargedRoots`, `MarkdownLintService.chargedRoots`, `OxfmtService.chargedRoots`, `OxlintService.chargedRoots`, `SpellCheckService.chargedRoots`, `YamlLintService.chargedRoots` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:48` |
| `NxExecutorService.commandOf` | 7 | `DependencyCruiserService.buildCommand`, `KnipService.buildCommand`, `MarkdownLintService.buildCommand`, `OxfmtService.buildCommand`, `OxlintService.buildCommand`, `SpellCheckService.buildCommand`, `YamlLintService.buildCommand` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:57` |

<details>
<summary>61 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `LinksService.link` | 7 | `NotInstalledError.constructor`, `LinksService.readManifests`, `LinksService.flatMap(…)`, `LinksService.findCopies`, `LinksService.linkInstalled`, `LinksService.linkWorkspace`, `LinksService.linkDeclared` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:299` |
| `SnapshotsService.open` | 7 | `SnapshotsService.findRoot`, `SnapshotsService.resolveSides`, `SnapshotsService.createScratch`, `SnapshotsService.writeWorkingTree`, `SnapshotsService.diff`, `SnapshotsService.flatMap(…)`, `SnapshotsService.writeSnapshot` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:366` |
| `NxExecutorService.judgeGroup` | 6 | `NxExecutorService.map(…)`, `NxExecutorService.run`, `NxExecutorService.commandOf`, `NxExecutorService.allTasks`, `NxExecutorService.chargedRoots`, `NxExecutorService.explain` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:140` |
| `NxService.listAffected` | 6 | `ExecutionService.requireSuccess`, `NxService.run`, `NxService.map(…)`, `NxService.filter(…)`, `NxService.toSorted(…)`, `NxService.map(…)` | `projects/common/processes/src/modules/nx/nx.service.ts:41` |
| `NxExecutorService.fixGroup` | 5 | `NxExecutorService.map(…)`, `NxExecutorService.run`, `NxExecutorService.commandOf`, `NxExecutorService.allTasks`, `NxExecutorService.runAlone` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:80` |
| `GithubService.findComment` | 4 | `ExecutionService.requireSuccess`, `ExecutionService.execute`, `GithubService.filter(…)`, `GithubService.map(…)` | `projects/common/processes/src/modules/github/github.service.ts:48` |
| `NxExecutorService.wantsFix` | 4 | `KnipService.fixes`, `MarkdownLintService.fixes`, `OxfmtService.fixes`, `OxlintService.fixes` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:222` |
| `NxExecutorService.runBatch` | 4 | `NxExecutorService.groupTasks`, `NxExecutorService.fixGroup`, `NxExecutorService.judgeGroup`, `NxExecutorService.printFailures` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:279` |
| `ExecutionService.executeAsyncOrThrow` | 3 | `ExecutionService.executeAsync`, `ExecutionService.requireSuccess`, `ExecutionService.commandLine` | `projects/common/processes/src/modules/execution/execution.service.ts:348` |
| `ExecutionService.executeOrThrow` | 3 | `ExecutionService.execute`, `ExecutionService.requireSuccess`, `ExecutionService.commandLine` | `projects/common/processes/src/modules/execution/execution.service.ts:360` |
| `NxExecutorService.runProject` | 3 | `NxExecutorService.run`, `NxExecutorService.commandOf`, `NxExecutorService.wantsFix` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:312` |
| `LinksService.linkInstalled` | 3 | `LinksService.listInstalled`, `LinksService.resolveTarget`, `LinksService.createLink` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:144` |
| `LinksService.readManifest` | 3 | `LinksService.listEntries`, `LinksService.flatMap(…)`, `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:221` |
| `LinksService.readManifests` | 3 | `LinksService.map(…)`, `LinksService.toSorted(…)`, `LinksService.findFolders` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:251` |
| `SidesService.run` | 3 | `SidesService.prepare`, `SidesService.filter(…)`, `SidesFailedError.constructor` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:50` |
| `SnapshotsService.diff` | 3 | `SnapshotsService.git`, `SnapshotsService.addFile`, `SnapshotsService.countEdits` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:117` |
| `SnapshotsService.findMergeBase` | 3 | `SnapshotsService.run`, `NoSharedCommitError.constructor`, `ExecutionService.requireSuccess` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:136` |
| `SnapshotsService.findRoot` | 3 | `SnapshotsService.run`, `NotARepositoryError.constructor`, `ExecutionService.requireSuccess` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:153` |
| `SnapshotsService.resolveCommit` | 3 | `UnknownRevisionError.constructor`, `SnapshotsService.run`, `ExecutionService.requireSuccess` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:244` |
| `SnapshotsService.resolveSides` | 3 | `SnapshotsService.hasBranch`, `SnapshotsService.resolveCommit`, `SnapshotsService.findMergeBase` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:262` |
| `SnapshotsService.writeSnapshot` | 3 | `SnapshotsService.git`, `SnapshotsService.map(…)`, `SnapshotsService.filter(…)` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:304` |
| `GithubService.upsertComment` | 2 | `GithubService.findComment`, `ExecutionService.execute` | `projects/common/processes/src/modules/github/github.service.ts:84` |
| `NxExecutorService.groupTasks` | 2 | `NxExecutorService.wantsFix`, `NxExecutorService.commandOf` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:108` |
| `NxExecutorService.run` | 2 | `ExecutionService.executeAsync`, `ExecutionService.stderrOf` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193` |
| `NxExecutorService.runAlone` | 2 | `NxExecutorService.run`, `NxExecutorService.commandOf` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:205` |
| `NxExecutorService.ownersOf` | 2 | `NxExecutorService.toSorted(…)`, `NxExecutorService.rootsHolding` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:245` |
| `NxService.graph` | 2 | `ExecutionService.requireSuccess`, `ExecutionService.execute` | `projects/common/processes/src/modules/nx/nx.service.ts:33` |
| `NxService.showProjects` | 2 | `ExecutionService.requireSuccess`, `ExecutionService.execute` | `projects/common/processes/src/modules/nx/nx.service.ts:94` |
| `LinksService.linkDeclared` | 2 | `LinksService.resolveTarget`, `LinksService.createLink` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:111` |
| `SnapshotsService.createScratch` | 2 | `InvalidPrefixError.constructor`, `SnapshotsService.removeLeftovers` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:104` |
| `SnapshotsService.git` | 2 | `ExecutionService.requireSuccess`, `SnapshotsService.run` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:173` |
| `SnapshotsService.hasBranch` | 2 | `SnapshotsService.run`, `ExecutionService.requireSuccess` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:181` |
| `SnapshotsService.run` | 2 | `SnapshotsService.filter(…)`, `ExecutionService.execute` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:279` |
| `ExecutionService.startDetached` | 1 | `ExecutionService.on(…)` | `projects/common/processes/src/modules/execution/execution.service.ts:403` |
| `GitService.getConfig` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/git/git.service.ts:24` |
| `GitService.setGlobalConfig` | 1 | `ExecutionService.executeOrThrow` | `projects/common/processes/src/modules/git/git.service.ts:39` |
| `GithubService.downloadRunArtifact` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/github/github.service.ts:29` |
| `HelmService.lint` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/helm/helm.service.ts:23` |
| `HelmService.template` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/helm/helm.service.ts:33` |
| `NxExecutorService.allTasks` | 1 | `NxExecutorService.map(…)` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:40` |
| `NxExecutorService.explain` | 1 | `NxExecutorService.runAlone` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:65` |
| `NxExecutorService.rootsHolding` | 1 | `NxExecutorService.filter(…)` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186` |
| `NxExecutorService.holdersOf` | 1 | `NxExecutorService.rootsHolding` | `projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:229` |
| `NxService.run` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/nx/nx.service.ts:86` |
| `LinksService.createLink` | 1 | `LinksService.createFolder` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:57` |
| `LinksService.findCopies` | 1 | `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:77` |
| `LinksService.findFolders` | 1 | `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:93` |
| `LinksService.flatMap(…)` | 1 | `LinksService.findFolders` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:98` |
| `LinksService.linkWorkspace` | 1 | `LinksService.createLink` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:177` |
| `LinksService.listInstalled` | 1 | `LinksService.flatMap(…)` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:199` |
| `LinksService.flatMap(…)` | 1 | `LinksService.listInstalled` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:204` |
| `LinksService.flatMap(…)` | 1 | `LinksService.listEntries` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:234` |
| `LinksService.map(…)` | 1 | `LinksService.readManifest` | `projects/common/processes/src/modules/snapshots/modules/links/links.service.ts:259` |
| `SidesFailedError.constructor` | 1 | `SidesFailedError.map(…)` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:11` |
| `SidesService.anonymous` | 1 | `ExecutionService.executeAsync` | `projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:37` |
| `SnapshotsService.removeLeftovers` | 1 | `SnapshotsService.removeLeftover` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:223` |
| `SnapshotsService.writeWorkingTree` | 1 | `SnapshotsService.git` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:334` |
| `SnapshotsService.readEntry` | 1 | `SnapshotsService.readTarget` | `projects/common/processes/src/modules/snapshots/snapshots.service.ts:406` |
| `SupervisorService.detach` | 1 | `ExecutionService.startDetached` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:33` |
| `SupervisorService.sequence` | 1 | `ExecutionService.execute` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:41` |
| `SupervisorService.wait` | 1 | `SupervisorService.anonymous` | `projects/common/processes/src/modules/supervisor/supervisor.service.ts:85` |

</details>
<!-- callidescope:end -->
