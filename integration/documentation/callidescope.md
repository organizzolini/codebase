<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `integration`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 535 |
| Files | 169 |
| Calls traced | 610 |
| Call stacks | 52 |
| Deepest stack | 8 |
| Stacks through recursion | 0 |
| Unfollowable calls | 31 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 8 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `CommentComparisonCommand.run`** — depth 8 · decorated-method

```text
🚀 CommentComparisonCommand.run([tool]: string[]): Promise<void> [integration/src/modules/comment-comparison/comment-comparison.command.ts:40]
   ↳ Comments the comparison, prints what happened, and sets the exit code.
  └─> CommentComparisonService.comment(name: string): CommentComparisonOutcome [integration/src/modules/comment-comparison/comment-comparison.service.ts:303]
     ↳ Compares with the base and comments what changed.
    └─> CommentComparisonService.compareAndComment(request: ComparisonRequest): CommentComparisonOutcome [integration/src/modules/comment-comparison/comment-comparison.service.ts:126]
       ↳ Compares, comments, and removes the old section.
      └─> CommentComparisonService.post(…): CommentComparisonOutcome [integration/src/modules/comment-comparison/comment-comparison.service.ts:208]
         ↳ Creates or updates the tool's comment; with nothing changed, only updates.
        └─> composeComment(tool: string, report: string, note: string): string [integration/src/modules/comment-comparison/comment-comparison.constants.ts:164]
           ↳ The comment's body; only a fully measured report claims nothing changes.
          └─> fitReport(report: string, tool: string, note?: string): string [integration/src/modules/comment-comparison/comment-comparison.constants.ts:147]
             ↳ The report, shortened to fit, then any note.
            └─> maximumReportCharacters(tool: string, note?: string): number [integration/src/modules/comment-comparison/comment-comparison.constants.ts:140]
               ↳ The most a report may hold, beside marker and note.
              └─> buildMarker(tool: string): string [integration/src/modules/comment-comparison/comment-comparison.constants.ts:137]
                 ↳ The hidden line that finds a tool's comment again.
```

**2. `PullRequestScreenshotsCommand.run`** — depth 8 · decorated-method

```text
🚀 PullRequestScreenshotsCommand.run(passedParameters: string[]): Promise<void> [integration/src/modules/pull-request-screenshots/pull-request-screenshots.command.ts:42]
   ↳ Runs one mode, prints what happened, and sets the exit code.
  └─> PullRequestScreenshotsService.synchronize(mode: ScreenshotsMode): ScreenshotsOutcome [integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:326]
     ↳ Posts the screenshots in `write`, or reports every problem in `check`.
    └─> PullRequestScreenshotsService.check(state: ScreenshotsState): ScreenshotsOutcome [integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:66]
       ↳ Reports everything wrong with the files and with what is posted.
      └─> PullRequestScreenshotsService.findFileProblems(state: ScreenshotsState): string[] [integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:118]
         ↳ Everything about the files themselves that no edit to the body can fix.
        └─> PullRequestScreenshotsService.findFolderProblems(tree: readonly string[]): string[] [integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:131]
           ↳ Files that break the layout, and each before with no after.
          └─> PullRequestScreenshotsService.readCaptures(files: readonly string[]): Capture[] [integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:202]
             ↳ Reads the well-named files as captures, sorted by their timestamps.
            └─> PullRequestScreenshotsService.flatMap(…)(…): { name: string; path: string; side: string | undefined; view: string; }[] [integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:208]
              └─> PullRequestScreenshotsService.nameOf(slug: string): string [integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:181]
                 ↳ A slug in sentence case: `focus-menu` is "Focus menu".
```

**3. `ConventionalConfigCommand.run`** — depth 8 · decorated-method

```text
🚀 ConventionalConfigCommand.run(passedParameters: string[], _options?: Record<string, unknown>): Promise<void> [integration/src/modules/synchronization/modules/conventional-config/conventional-config.command.ts:54]
   ↳ Runs the conventional-config sync command, delegating to helpers and exiting 1 on drift.
  └─> ConventionalConfigCommand.synchronize(mode: SynchronizationMode): Promise<boolean> [integration/src/modules/synchronization/modules/conventional-config/conventional-config.command.ts:73]
     ↳ Synchronizes conventional-commit config and reports success without exiting.
    └─> ConventionalConfigService.runSynchronization(mode: string): boolean [integration/src/modules/synchronization/modules/conventional-config/conventional-config.service.ts:242]
       ↳ Runs the workflow in check or write mode, reporting whether it succeeded.
      └─> ConventionalConfigService.handleCheckMode(context: SyncContext): boolean [integration/src/modules/synchronization/modules/conventional-config/conventional-config.service.ts:128]
         ↳ Validates the configuration files are in sync with `conventional.config.cjs`, returning success rather than exiting so…
        └─> ConventionalConfigValidatorsService.checkAllSkillsSync(config: ConventionalConfig, skillFiles: string[]): boolean [integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:105]
           ↳ Validates that every configured skill file has synchronized type/scope tables.
          └─> ConventionalConfigValidatorsService.checkSkillSync(config: ConventionalConfig, skillFile: string): boolean [integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:243]
             ↳ Validates a skill file's type/scope markdown tables against source config.
            └─> ConventionalConfigValidatorsService.validateMarkerValues(…): boolean [integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:73]
               ↳ Compares skill marker values against source values and logs any mismatch.
              └─> ConventionalConfigValidatorsService.showDifference(source: string[], target: string[], targetName: string): void [integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:53]
                 ↳ Logs the items missing from and extra in the target compared to the source.
```

<details>
<summary>49 more call stacks</summary>

**4. `dependencyCruiserBatchExecutor`** — depth ≥ 8 · orphan-root

```text
🚀 dependencyCruiserBatchExecutor(…): Promise<NxBatchResults> [integration/src/executors/dependency-cruiser/batch-executor.ts:11]
   ↳ Judges every dependency-cruiser task Nx batched, each passing, failing and caching by itself.
  └─> NxExecutorService.runBatch(…): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:279]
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

**5. `knipBatchExecutor`** — depth ≥ 8 · orphan-root

```text
🚀 knipBatchExecutor(…): Promise<NxBatchResults> [integration/src/executors/knip/batch-executor.ts:11]
   ↳ Judges every knip task Nx batched, each passing, failing and caching by itself.
  └─> NxExecutorService.runBatch(…): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:279]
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

**6. `markdownLintBatchExecutor`** — depth ≥ 8 · orphan-root

```text
🚀 markdownLintBatchExecutor(…): Promise<NxBatchResults> [integration/src/executors/markdown-lint/batch-executor.ts:11]
   ↳ Judges every markdown-lint task Nx batched, each passing, failing and caching by itself.
  └─> NxExecutorService.runBatch(…): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:279]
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

**7. `oxfmtBatchExecutor`** — depth ≥ 8 · orphan-root

```text
🚀 oxfmtBatchExecutor(…): Promise<NxBatchResults> [integration/src/executors/oxfmt/batch-executor.ts:11]
   ↳ Judges every oxfmt task Nx batched, each passing, failing and caching by itself.
  └─> NxExecutorService.runBatch(…): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:279]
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

**8. `oxlintBatchExecutor`** — depth ≥ 8 · orphan-root

```text
🚀 oxlintBatchExecutor(…): Promise<NxBatchResults> [integration/src/executors/oxlint/batch-executor.ts:11]
   ↳ Judges every oxlint task Nx batched, each passing, failing and caching by itself.
  └─> NxExecutorService.runBatch(…): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:279]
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

**9. `spellCheckBatchExecutor`** — depth ≥ 8 · orphan-root

```text
🚀 spellCheckBatchExecutor(…): Promise<NxBatchResults> [integration/src/executors/spell-check/batch-executor.ts:11]
   ↳ Judges every spell-check task Nx batched, each passing, failing and caching by itself.
  └─> NxExecutorService.runBatch(…): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:279]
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

**10. `yamlLintBatchExecutor`** — depth ≥ 8 · orphan-root

```text
🚀 yamlLintBatchExecutor(…): Promise<NxBatchResults> [integration/src/executors/yaml-lint/batch-executor.ts:11]
   ↳ Judges every yaml-lint task Nx batched, each passing, failing and caching by itself.
  └─> NxExecutorService.runBatch(…): Promise<NxBatchResults> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:279]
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

**11. `RunAffectedCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 RunAffectedCommand.run(): Promise<void> [integration/src/modules/run-affected/run-affected.command.ts:63]
   ↳ Plans the affected runs, reports what a template added, and makes them.
  └─> RunAffectedService.plan(): RunAffectedOutcome [integration/src/modules/run-affected/run-affected.service.ts:208]
     ↳ Works out the `nx affected` runs this environment asks for.
    └─> TargetGroupsService.expand(target: string): TargetGroupsExpansion [integration/src/modules/run-affected/modules/target-groups/target-groups.service.ts:80]
       ↳ Replaces each group in a comma-separated list with its checks, excluding projects that have a check but declare none of…
      └─> TargetGroupsService.flatMap(…)(this: undefined, name: string): string[] [integration/src/modules/run-affected/modules/target-groups/target-groups.service.ts:84]
        └─> TargetGroupsService.membersOf(target: string, projects: TargetsByProject): string[] [integration/src/modules/run-affected/modules/target-groups/target-groups.service.ts:35]
           ↳ Lists a target's members in every project, or itself when it is no group.
          └─> TargetGroupsService.flatMap(…)(…): string[] [integration/src/modules/run-affected/modules/target-groups/target-groups.service.ts:36]
            └─> TargetGroupsService.filter(…)(name: unknown): name is string [integration/src/modules/run-affected/modules/target-groups/target-groups.service.ts:41]
```

**12. `ProjectPortsCommand.run`** — depth 7 · decorated-method

```text
🚀 ProjectPortsCommand.run(passedParameters: string[], _options?: Record<string, unknown>): Promise<void> [integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:239]
   ↳ Runs the project-ports sync command in check or write mode.
  └─> ProjectPortsCommand.synchronize(mode: SynchronizationMode): Promise<boolean> [integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:258]
     ↳ Synchronizes every application's port and reports success without exiting.
    └─> ProjectPortsCommand.findPortProjects(root: string): PortProject[] [integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:86]
       ↳ Every `*-api` and `*-web` project, whether directly under `projects` or in a domain folder.
      └─> ProjectPortsCommand.flatMap(…)(this: undefined, entry: Dirent<string>): string[] [integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:92]
        └─> ProjectPortsCommand.findProjectDirectories(root: string, directory: string): string[] [integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:104]
           ↳ The projects directly under a directory, which are those that hold a `project.json`.
          └─> ProjectPortsCommand.filter(…)(child: string): boolean [integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:108]
            └─> ProjectPortsCommand.isProject(root: string, directory: string): boolean [integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:112]
               ↳ Whether a directory is an Nx project.
```

**13. `VscodeExtensionsCommand.run`** — depth 7 · decorated-method

```text
🚀 VscodeExtensionsCommand.run(passedParameters: string[], _options?: Record<string, unknown>): Promise<void> [integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:189]
   ↳ Runs the vscode-extensions sync command in check or write mode.
  └─> VscodeExtensionsCommand.synchronize(mode: SynchronizationMode): Promise<boolean> [integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:208]
     ↳ Synchronizes both devcontainer extension lists and reports success without exiting.
    └─> VscodeExtensionsCommand.map(…)(…): boolean [integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:215]
      └─> VscodeExtensionsCommand.synchronizeDevcontainer(…): boolean [integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:141]
         ↳ Brings one devcontainer into line, or reports how it differs, and says whether it was current.
        └─> VscodeExtensionsCommand.reportDrift(…): void [integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:111]
           ↳ Reports every list of one devcontainer that differs from the source.
          └─> VscodeExtensionsCommand.reportDifferences(difference: ExtensionListDifference): void [integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:97]
             ↳ Logs every entry that differs between the source list and a devcontainer's list.
            └─> VscodeExtensionsCommand.hasSameEntries(left: string[], right: string[]): boolean [integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:64]
               ↳ Whether two lists hold the same entries, in any order.
```

**14. `VerifyCodeqlCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 VerifyCodeqlCommand.run(): Promise<void> [integration/src/modules/verify-codeql/verify-codeql.command.ts:39]
   ↳ Runs CodeQL verification and sets the process exit code.
  └─> VerifyCodeqlService.verify(options?: VerifyCodeqlOptions): Promise<VerifyCodeqlVerdict> [integration/src/modules/verify-codeql/verify-codeql.service.ts:320]
     ↳ Polls until CodeQL succeeds, fails, or exceeds the wait timeout.
    └─> VerifyCodeqlService.pollUntilSettled(…): Promise<VerifyCodeqlVerdict> [integration/src/modules/verify-codeql/verify-codeql.service.ts:229]
       ↳ Polls until a terminal verdict is reached or the wait budget expires.
      └─> VerifyCodeqlService.pollOnce(…): VerifyCodeqlPollResult [integration/src/modules/verify-codeql/verify-codeql.service.ts:199]
         ↳ Runs one polling check against the workflow runs and check runs APIs.
        └─> VerifyCodeqlService.findLatestCodeqlRun(repository: string, headSha: string): undefined | WorkflowRun [integration/src/modules/verify-codeql/verify-codeql.service.ts:182]
           ↳ Returns the newest CodeQL default-setup workflow run for the commit.
          └─> VerifyCodeqlService.fetchPages<T>(endpoint: string, pageSchema: z.ZodType<T>): T[] [integration/src/modules/verify-codeql/verify-codeql.service.ts:144]
             ↳ Queries one paginated GitHub API endpoint and validates every page.
            └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
               ↳ Runs a command to completion, returning its output and exit code.
```

**15. `ImportPrTaskCacheCommand.run`** — depth 6 · decorated-method

```text
🚀 ImportPrTaskCacheCommand.run(): Promise<void> [integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.command.ts:42]
   ↳ Imports the cache and prints what happened.
  └─> ImportPrTaskCacheService.import(): TaskDatabaseReport [integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:172]
     ↳ Imports the pull request's cache when this run is a merge group's. Never throws; a failure is only a warning.
    └─> ImportPrTaskCacheService.locate(): ImportStop | LocatedArtifact [integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:127]
       ↳ Finds the artifact to import, or says why there is none.
      └─> ImportPrTaskCacheService.findPullRequest(): ImportStop | TrustedPullRequest [integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:100]
         ↳ Finds the pull request a merge group tests, when it comes from this repository, or says why there is nothing to import.
        └─> ImportPrTaskCacheService.api(args: readonly string[]): string [integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:57]
           ↳ Runs `gh api` and returns its trimmed output, or fails the import.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
             ↳ Runs a command to completion, returning its output and exit code.
```

**16. `SetupCodebaseCommand.run`** — depth 6 · decorated-method

```text
🚀 SetupCodebaseCommand.run(): Promise<void> [integration/src/modules/setup-codebase/setup-codebase.command.ts:86]
   ↳ Runs the steps this job asked for, prints what they decided, and sets the exit code.
  └─> ImportPrTaskCacheService.import(): TaskDatabaseReport [integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:172]
     ↳ Imports the pull request's cache when this run is a merge group's. Never throws; a failure is only a warning.
    └─> ImportPrTaskCacheService.locate(): ImportStop | LocatedArtifact [integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:127]
       ↳ Finds the artifact to import, or says why there is none.
      └─> ImportPrTaskCacheService.findPullRequest(): ImportStop | TrustedPullRequest [integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:100]
         ↳ Finds the pull request a merge group tests, when it comes from this repository, or says why there is nothing to import.
        └─> ImportPrTaskCacheService.api(args: readonly string[]): string [integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:57]
           ↳ Runs `gh api` and returns its trimmed output, or fails the import.
          └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
             ↳ Runs a command to completion, returning its output and exit code.
```

**17. `PackageManifestsCommand.run`** — depth 6 · decorated-method

```text
🚀 PackageManifestsCommand.run(passedParameters: string[]): Promise<void> [integration/src/modules/synchronization/modules/package-manifests/package-manifests.command.ts:52]
   ↳ Runs the package-manifests sync command and exits 1 on drift in check mode.
  └─> PackageManifestsCommand.synchronize(mode: SynchronizationMode): Promise<boolean> [integration/src/modules/synchronization/modules/package-manifests/package-manifests.command.ts:68]
     ↳ Synchronizes package manifest metadata and reports success without exiting.
    └─> PackageManifestsService.writeAll(workspaceRoot: string): void [integration/src/modules/synchronization/modules/package-manifests/package-manifests.service.ts:205]
       ↳ Writes the derived metadata across all publishable packages.
      └─> PackageManifestsService.writePackageManifest(…): void [integration/src/modules/synchronization/modules/package-manifests/package-manifests.service.ts:218]
         ↳ Writes the derived metadata into an individual package's package.json.
        └─> PackageManifestsService.sortKeys(object: Record<string, unknown>): Record<string, unknown> [integration/src/modules/synchronization/modules/package-manifests/package-manifests.service.ts:83]
           ↳ Sorts an object's keys alphabetically, ignoring case.
          └─> PackageManifestsService.toSorted(…)(leftKey: string, rightKey: string): number [integration/src/modules/synchronization/modules/package-manifests/package-manifests.service.ts:85]
```

**18. `CatalogManifestsCommand.run`** — depth 6 · decorated-method

```text
🚀 CatalogManifestsCommand.run(): Promise<void> [integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.command.ts:50]
   ↳ Checks every workspace manifest and exits 0 or 1 on the verdict.
  └─> CatalogManifestsCommand.synchronize(): Promise<boolean> [integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.command.ts:57]
     ↳ Checks every workspace manifest and reports whether all conform. Never writes.
    └─> CatalogManifestsCommand.flatMap(…)(this: undefined, manifestPath: string): string[] [integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.command.ts:63]
      └─> CatalogManifestsService.validateManifestDependencies(manifestPath: string, manifest: PackageManifest): string[] [integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.service.ts:65]
         ↳ Every mis-pinned dependency in one manifest, in every section.
        └─> CatalogManifestsService.isInternalWorkspaceDependency(dependencyName: string): boolean [integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.service.ts:39]
           ↳ Whether this dependency names one of this workspace's own packages.
          └─> CatalogManifestsService.some(…)(scope: string): boolean [integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.service.ts:40]
```

**19. `SkillExclusionsCommand.run`** — depth ≥ 6 · decorated-method

```text
🚀 SkillExclusionsCommand.run(passedParameters: string[]): Promise<void> [integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:161]
   ↳ Runs the skill-exclusions sync command in check or write mode.
  └─> SkillExclusionsCommand.synchronize(mode: SynchronizationMode): Promise<boolean> [integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:176]
     ↳ Synchronizes the exclusion lists and reports success without exiting.
    └─> SkillExclusionsCommand.findStaleFiles(inputs: SkillExclusionInputs): string[] [integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:66]
       ↳ Every file whose generated block differs from what the lockfile implies.
      └─> SkillExclusionsCommand.filter(…)(file: SkillExclusionFile): boolean [integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:67]
        └─> SkillExclusionsCommand.readExclusionFile(…): { afterMarker: string; beforeMarker: string; generatedContent: string; } [integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:75]
           ↳ Splits one exclusion file around its generated block.
          └─> SkillExclusionsCommand.renderStartMarker(file: SkillExclusionFile): string [integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:135]
             ↳ The comment opening this file's generated block, in its own syntax.
```

**20. `SkillDescriptionsCommand.run`** — depth 6 · decorated-method

```text
🚀 SkillDescriptionsCommand.run(): Promise<void> [integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.command.ts:53]
   ↳ Checks every authored skill and exits 0 or 1 on the verdict.
  └─> SkillDescriptionsCommand.synchronize(): Promise<boolean> [integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.command.ts:60]
     ↳ Checks every authored skill and reports whether all fit. Never writes.
    └─> SkillDescriptionsService.findOverlongDescriptions(workspaceRoot: string, skillPaths: string[]): OverlongSkillDescription[] [integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:86]
       ↳ Every authored skill whose description holds more words than the limit.
      └─> SkillDescriptionsService.map(…)(skillPath: string): { skillPath: string; words: number; } [integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:91]
        └─> SkillDescriptionsService.countWords(text: string): number [integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:81]
           ↳ Counts words the way `wc -w` does: runs of non-whitespace.
          └─> SkillDescriptionsService.filter(…)(word: string): boolean [integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:82]
```

**21. `CollectCodometerBaselineCommand.run`** — depth 5 · decorated-method

```text
🚀 CollectCodometerBaselineCommand.run(): Promise<void> [integration/src/modules/comment-comparison/modules/collect-codometer-baseline/collect-codometer-baseline.command.ts:42]
   ↳ Gathers the reports and prints what it found.
  └─> CollectCodometerBaselineService.collect(root?: string): CollectCodometerBaselineReport [integration/src/modules/comment-comparison/modules/collect-codometer-baseline/collect-codometer-baseline.service.ts:175]
     ↳ Restores the earlier baseline, then overlays each report beneath `root`.
    └─> CollectCodometerBaselineService.restorePrevious(root: string): string [integration/src/modules/comment-comparison/modules/collect-codometer-baseline/collect-codometer-baseline.service.ts:124]
       ↳ Downloads the newest earlier baseline into the baseline directory.
      └─> GithubService.downloadRunArtifact(runId: string, name: string, directory: string): ExecutionResult [projects/common/processes/src/modules/github/github.service.ts:29]
         ↳ Downloads the named artifact of a workflow run into `directory`.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
           ↳ Runs a command to completion, returning its output and exit code.
```

**22. `DevcontainerConfigurationCommand.run`** — depth 5 · decorated-method

```text
🚀 DevcontainerConfigurationCommand.run(passedParameters: string[], _options?: Record<string, unknown>): Promise<void> [integration/src/modules/synchronization/modules/devcontainer-configuration/devcontainer-configuration.command.ts:260]
   ↳ Runs the devcontainer-configuration sync command in check or write mode.
  └─> DevcontainerConfigurationCommand.synchronize(mode: SynchronizationMode): Promise<boolean> [integration/src/modules/synchronization/modules/devcontainer-configuration/devcontainer-configuration.command.ts:279]
     ↳ Synchronizes the cloud devcontainer config and reports success without exiting.
    └─> DevcontainerConfigurationCommand.applySync(…): DevcontainerConfiguration [integration/src/modules/synchronization/modules/devcontainer-configuration/devcontainer-configuration.command.ts:62]
       ↳ Merges local devcontainer fields into a copy of the cloud config, preserving cloud-only keys.
      └─> DevcontainerConfigurationCommand.syncFeatures(…): void [integration/src/modules/synchronization/modules/devcontainer-configuration/devcontainer-configuration.command.ts:178]
         ↳ Merges features from local and cloud configs, keeping Docker features from cloud.
        └─> DevcontainerConfigurationCommand.isDockerFeatureKey(key: string): boolean [integration/src/modules/synchronization/modules/devcontainer-configuration/devcontainer-configuration.command.ts:125]
           ↳ Returns true if the feature key refers to a Docker-in-Docker or Docker-outside-of-Docker feature.
```

**23. `LockfileCommand.run`** — depth 5 · decorated-method

```text
🚀 LockfileCommand.run(): Promise<void> [integration/src/modules/synchronization/modules/lockfile/lockfile.command.ts:55]
   ↳ Checks the lockfile and exits 0 or 1 on pnpm's verdict.
  └─> LockfileCommand.synchronize(): Promise<boolean> [integration/src/modules/synchronization/modules/lockfile/lockfile.command.ts:62]
     ↳ Checks the lockfile and reports whether pnpm accepted it. Never writes.
    └─> LockfileService.checkLockfile(): FrozenInstallResult [integration/src/modules/synchronization/modules/lockfile/lockfile.service.ts:58]
       ↳ Runs `pnpm install --frozen-lockfile --lockfile-only`: the bare name, then the Node's own directory, as a git hook may…
      └─> LockfileService.runFrozenInstall(packageManagerPath: string): FrozenInstallResult [integration/src/modules/synchronization/modules/lockfile/lockfile.service.ts:34]
         ↳ Runs one candidate pnpm, merging both of its streams.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
           ↳ Runs a command to completion, returning its output and exit code.
```

**24. `AgentInstructionsCommand.run`** — depth 5 · decorated-method

```text
🚀 AgentInstructionsCommand.run(passedParameters: string[]): Promise<void> [integration/src/modules/synchronization/modules/readme-projects/modules/agent-instructions/agent-instructions.command.ts:54]
   ↳ Runs the derivation in check or write mode and exits 0 or 1 on the verdict.
  └─> AgentInstructionsCommand.synchronize(mode: SynchronizationMode): Promise<boolean> [integration/src/modules/synchronization/modules/readme-projects/modules/agent-instructions/agent-instructions.command.ts:68]
     ↳ Checks or writes every project's link and reports whether all are in place.
    └─> AgentInstructionsService.findUnlinkedProjects(workspaceRoot: string): string[] [integration/src/modules/synchronization/modules/readme-projects/modules/agent-instructions/agent-instructions.service.ts:60]
       ↳ Every project path whose `AGENTS.md` has no `CLAUDE.md` link beside it.
      └─> AgentInstructionsService.filter(…)(projectPath: string): boolean [integration/src/modules/synchronization/modules/readme-projects/modules/agent-instructions/agent-instructions.service.ts:64]
        └─> AgentInstructionsService.isLinked(linkPath: string): boolean [integration/src/modules/synchronization/modules/readme-projects/modules/agent-instructions/agent-instructions.service.ts:41]
           ↳ Whether the link file is a symlink to the instructions file.
```

**25. `AdoptTaskDatabaseCommand.run`** — depth 5 · decorated-method

```text
🚀 AdoptTaskDatabaseCommand.run(): Promise<void> [integration/src/modules/task-database/modules/adopt-task-database/adopt-task-database.command.ts:42]
   ↳ Runs the step and prints what it reports.
  └─> TaskDatabaseService.adopt(): TaskDatabaseReport [integration/src/modules/task-database/task-database.service.ts:349]
     ↳ Renames the newest restored database to this machine's id, which Nx opens, and discards the rest.
    └─> TaskDatabaseService.planAdoption(databases: readonly string[]): AdoptionPlan [integration/src/modules/task-database/task-database.service.ts:245]
       ↳ Decides what adopting would do, or why it should do nothing.
      └─> TaskDatabaseService.readMachineId(): string [integration/src/modules/task-database/task-database.service.ts:313]
         ↳ This machine's id, from the first readable, non-empty id file.
        └─> TaskDatabaseService.filter(…)(file: string): boolean [integration/src/modules/task-database/task-database.service.ts:317]
```

**26. `MergeTaskCacheCommand.run`** — depth 5 · decorated-method

```text
🚀 MergeTaskCacheCommand.run(parameters: string[]): Promise<void> [integration/src/modules/task-database/modules/merge-task-cache/merge-task-cache.command.ts:44]
   ↳ Merges the cache the first parameter names, and prints what happened.
  └─> TaskDatabaseService.merge(source: string): TaskDatabaseReport [integration/src/modules/task-database/task-database.service.ts:430]
     ↳ Merges another run's Nx cache into this one, so its finished tasks are hits. A failure skips the merge with a warning.
    └─> TaskDatabaseService.checkSource(source: string): MergeSource [integration/src/modules/task-database/task-database.service.ts:87]
       ↳ Finds the database a source would be merged from, or why it cannot be.
      └─> TaskDatabaseService.list(directory?: string): string[] [integration/src/modules/task-database/task-database.service.ts:205]
         ↳ Lists every task database in a directory, this cache's by default, in name order, and nothing when there is none.
        └─> TaskDatabaseService.map(…)(name: string): string [integration/src/modules/task-database/task-database.service.ts:214]
```

**27. `dependencyCruiserExecutor`** — depth ≥ 5 · orphan-root

```text
🚀 dependencyCruiserExecutor(…): Promise<{ success: boolean; }> [integration/src/executors/dependency-cruiser/executor.ts:11]
   ↳ Runs dependency-cruiser over one project, when batching is off or a task stands alone.
  └─> NxExecutorService.runProject(…): Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:312]
     ↳ Runs one project's task, when batching is off or a task stands alone.
    └─> NxExecutorService.run(command: Command, workspaceRoot: string): Promise<ExecutionResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193]
       ↳ Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`.
      └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
         ↳ Runs a command to completion without blocking. Never rejects.
        └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
           ↳ A child's folder, environment, deadline and three standard streams.
```

**28. `knipExecutor`** — depth ≥ 5 · orphan-root

```text
🚀 knipExecutor(…): Promise<{ success: boolean; }> [integration/src/executors/knip/executor.ts:11]
   ↳ Runs knip over one project, when batching is off or a task stands alone.
  └─> NxExecutorService.runProject(…): Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:312]
     ↳ Runs one project's task, when batching is off or a task stands alone.
    └─> NxExecutorService.run(command: Command, workspaceRoot: string): Promise<ExecutionResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193]
       ↳ Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`.
      └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
         ↳ Runs a command to completion without blocking. Never rejects.
        └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
           ↳ A child's folder, environment, deadline and three standard streams.
```

**29. `markdownLintExecutor`** — depth ≥ 5 · orphan-root

```text
🚀 markdownLintExecutor(…): Promise<{ success: boolean; }> [integration/src/executors/markdown-lint/executor.ts:11]
   ↳ Runs markdownlint-cli2 over one project, when batching is off or a task stands alone.
  └─> NxExecutorService.runProject(…): Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:312]
     ↳ Runs one project's task, when batching is off or a task stands alone.
    └─> NxExecutorService.run(command: Command, workspaceRoot: string): Promise<ExecutionResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193]
       ↳ Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`.
      └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
         ↳ Runs a command to completion without blocking. Never rejects.
        └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
           ↳ A child's folder, environment, deadline and three standard streams.
```

**30. `oxfmtExecutor`** — depth ≥ 5 · orphan-root

```text
🚀 oxfmtExecutor(…): Promise<{ success: boolean; }> [integration/src/executors/oxfmt/executor.ts:11]
   ↳ Runs oxfmt over one project, when batching is off or a task stands alone.
  └─> NxExecutorService.runProject(…): Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:312]
     ↳ Runs one project's task, when batching is off or a task stands alone.
    └─> NxExecutorService.run(command: Command, workspaceRoot: string): Promise<ExecutionResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193]
       ↳ Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`.
      └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
         ↳ Runs a command to completion without blocking. Never rejects.
        └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
           ↳ A child's folder, environment, deadline and three standard streams.
```

**31. `oxlintExecutor`** — depth ≥ 5 · orphan-root

```text
🚀 oxlintExecutor(…): Promise<{ success: boolean; }> [integration/src/executors/oxlint/executor.ts:11]
   ↳ Runs oxlint over one project, when batching is off or a task stands alone.
  └─> NxExecutorService.runProject(…): Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:312]
     ↳ Runs one project's task, when batching is off or a task stands alone.
    └─> NxExecutorService.run(command: Command, workspaceRoot: string): Promise<ExecutionResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193]
       ↳ Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`.
      └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
         ↳ Runs a command to completion without blocking. Never rejects.
        └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
           ↳ A child's folder, environment, deadline and three standard streams.
```

**32. `spellCheckExecutor`** — depth ≥ 5 · orphan-root

```text
🚀 spellCheckExecutor(…): Promise<{ success: boolean; }> [integration/src/executors/spell-check/executor.ts:11]
   ↳ Runs cspell over one project, when batching is off or a task stands alone.
  └─> NxExecutorService.runProject(…): Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:312]
     ↳ Runs one project's task, when batching is off or a task stands alone.
    └─> NxExecutorService.run(command: Command, workspaceRoot: string): Promise<ExecutionResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193]
       ↳ Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`.
      └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
         ↳ Runs a command to completion without blocking. Never rejects.
        └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
           ↳ A child's folder, environment, deadline and three standard streams.
```

**33. `yamlLintExecutor`** — depth ≥ 5 · orphan-root

```text
🚀 yamlLintExecutor(…): Promise<{ success: boolean; }> [integration/src/executors/yaml-lint/executor.ts:11]
   ↳ Runs yamllint over one project, when batching is off or a task stands alone.
  └─> NxExecutorService.runProject(…): Promise<{ success: boolean; }> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:312]
     ↳ Runs one project's task, when batching is off or a task stands alone.
    └─> NxExecutorService.run(command: Command, workspaceRoot: string): Promise<ExecutionResult> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:193]
       ↳ Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`.
      └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:300]
         ↳ Runs a command to completion without blocking. Never rejects.
        └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:128]
           ↳ A child's folder, environment, deadline and three standard streams.
```

**34. `CleanupCodebaseCommand.run`** — depth 4 · decorated-method

```text
🚀 CleanupCodebaseCommand.run(): Promise<void> [integration/src/modules/cleanup-codebase/cleanup-codebase.command.ts:45]
   ↳ Verifies the database, keeps the newest, and prints what they report.
  └─> TaskDatabaseService.verify(): TaskDatabaseReport [integration/src/modules/task-database/task-database.service.ts:468]
     ↳ Discards every database that fails `PRAGMA integrity_check`, since a damaged one saved would be inherited by later jobs.
    └─> TaskDatabaseService.list(directory?: string): string[] [integration/src/modules/task-database/task-database.service.ts:205]
       ↳ Lists every task database in a directory, this cache's by default, in name order, and nothing when there is none.
      └─> TaskDatabaseService.map(…)(name: string): string [integration/src/modules/task-database/task-database.service.ts:214]
```

**35. `ReadmeProjectsCommand.run`** — depth 4 · decorated-method

```text
🚀 ReadmeProjectsCommand.run(): Promise<void> [integration/src/modules/synchronization/modules/readme-projects/readme-projects.command.ts:49]
   ↳ Checks every workspace project and exits 0 or 1 on the verdict.
  └─> ReadmeProjectsCommand.synchronize(): Promise<boolean> [integration/src/modules/synchronization/modules/readme-projects/readme-projects.command.ts:56]
     ↳ Checks every workspace project and reports whether all are linked. Never writes.
    └─> ReadmeProjectsService.resolveWorkspaceProjectPaths(workspaceRoot: string): string[] [integration/src/modules/synchronization/modules/readme-projects/readme-projects.service.ts:110]
       ↳ Every workspace project's scope-relative path, e.g. `projects/common/observability`.
      └─> ReadmeProjectsService.findRootProjectPaths(workspaceRoot: string): string[] [integration/src/modules/synchronization/modules/readme-projects/readme-projects.service.ts:73]
         ↳ Every project directly in the workspace root: a non-hidden directory with a `package.json`.
```

**36. `SynchronizationCommand.run`** — depth ≥ 4 · decorated-method

```text
🚀 SynchronizationCommand.run(passedParameters: string[]): Promise<void> [integration/src/modules/synchronization/synchronization.command.ts:86]
   ↳ Runs every synchronization, exiting once if any reported drift.
  └─> SynchronizationService.resolveSynchronizationModeOrExit(options: SynchronizationModeResolutionOptions): SynchronizationMode [integration/src/modules/synchronization/synchronization.service.ts:59]
     ↳ Resolves synchronization mode or exits the process when the mode is invalid.
    └─> SynchronizationService.resolveModeValue(…): SynchronizationModeResolutionResult [integration/src/modules/synchronization/synchronization.service.ts:40]
       ↳ Resolves mode value and indicates whether it is valid without side effects.
      └─> SynchronizationService.isSynchronizationMode(modeValue: string): modeValue is SynchronizationMode [integration/src/modules/synchronization/synchronization.service.ts:54]
         ↳ Returns true when the provided value is a supported synchronization mode.
```

**37. `KeepTaskDatabaseCommand.run`** — depth 4 · decorated-method

```text
🚀 KeepTaskDatabaseCommand.run(): Promise<void> [integration/src/modules/task-database/modules/keep-task-database/keep-task-database.command.ts:41]
   ↳ Runs the step and prints what it reports.
  └─> TaskDatabaseService.keep(): TaskDatabaseReport [integration/src/modules/task-database/task-database.service.ts:377]
     ↳ Keeps only the newest database, warning when there was more than one. Several means Nx opened a name of its own again.
    └─> TaskDatabaseService.list(directory?: string): string[] [integration/src/modules/task-database/task-database.service.ts:205]
       ↳ Lists every task database in a directory, this cache's by default, in name order, and nothing when there is none.
      └─> TaskDatabaseService.map(…)(name: string): string [integration/src/modules/task-database/task-database.service.ts:214]
```

**38. `VerifyTaskDatabaseCommand.run`** — depth 4 · decorated-method

```text
🚀 VerifyTaskDatabaseCommand.run(): Promise<void> [integration/src/modules/task-database/modules/verify-task-database/verify-task-database.command.ts:39]
   ↳ Runs the step and prints what it reports.
  └─> TaskDatabaseService.verify(): TaskDatabaseReport [integration/src/modules/task-database/task-database.service.ts:468]
     ↳ Discards every database that fails `PRAGMA integrity_check`, since a damaged one saved would be inherited by later jobs.
    └─> TaskDatabaseService.list(directory?: string): string[] [integration/src/modules/task-database/task-database.service.ts:205]
       ↳ Lists every task database in a directory, this cache's by default, in name order, and nothing when there is none.
      └─> TaskDatabaseService.map(…)(name: string): string [integration/src/modules/task-database/task-database.service.ts:214]
```

**39. `DependencyCruiserService.chargedRoots`** — depth 4 · orphan-root

```text
🚀 DependencyCruiserService.chargedRoots(…): ReadonlySet<string> | undefined [integration/src/executors/dependency-cruiser/dependency-cruiser.service.ts:59]
   ↳ The projects with an error. Unreadable output, or an error outside them all, charges none.
  └─> NxExecutorService.ownersOf(files: readonly string[], roots: readonly string[]): NxOwnedFiles [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:245]
     ↳ The deepest root holding each file, so a nested project's parent is not charged.
    └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
       ↳ The roots whose directory holds a file, matched on whole path segments.
      └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**40. `KnipService.chargedRoots`** — depth 4 · orphan-root

```text
🚀 KnipService.chargedRoots(…): ReadonlySet<string> | undefined [integration/src/executors/knip/knip.service.ts:57]
   ↳ The workspaces with an issue. An issue outside them all is not theirs, and unreadable output charges none.
  └─> NxExecutorService.ownersOf(files: readonly string[], roots: readonly string[]): NxOwnedFiles [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:245]
     ↳ The deepest root holding each file, so a nested project's parent is not charged.
    └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
       ↳ The roots whose directory holds a file, matched on whole path segments.
      └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**41. `MarkdownLintService.chargedRoots`** — depth 4 · orphan-root

```text
🚀 MarkdownLintService.chargedRoots(…): ReadonlySet<string> [integration/src/executors/markdown-lint/markdown-lint.service.ts:47]
   ↳ The projects holding a file a finding names.
  └─> NxExecutorService.holdersOf(files: readonly string[], roots: readonly string[]): ReadonlySet<string> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:229]
     ↳ Every root whose directory holds a file, so a nested project's parent too.
    └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
       ↳ The roots whose directory holds a file, matched on whole path segments.
      └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**42. `OxfmtService.chargedRoots`** — depth 4 · orphan-root

```text
🚀 OxfmtService.chargedRoots(…): ReadonlySet<string> [integration/src/executors/oxfmt/oxfmt.service.ts:51]
   ↳ The projects holding a file `--list-different` names, one a line.
  └─> NxExecutorService.holdersOf(files: readonly string[], roots: readonly string[]): ReadonlySet<string> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:229]
     ↳ Every root whose directory holds a file, so a nested project's parent too.
    └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
       ↳ The roots whose directory holds a file, matched on whole path segments.
      └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**43. `OxlintService.chargedRoots`** — depth 4 · orphan-root

```text
🚀 OxlintService.chargedRoots(…): ReadonlySet<string> | undefined [integration/src/executors/oxlint/oxlint.service.ts:61]
   ↳ The projects with an error. Unreadable output, or an error outside them all, charges none.
  └─> NxExecutorService.ownersOf(files: readonly string[], roots: readonly string[]): NxOwnedFiles [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:245]
     ↳ The deepest root holding each file, so a nested project's parent is not charged.
    └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
       ↳ The roots whose directory holds a file, matched on whole path segments.
      └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**44. `SpellCheckService.chargedRoots`** — depth 4 · orphan-root

```text
🚀 SpellCheckService.chargedRoots(…): ReadonlySet<string> [integration/src/executors/spell-check/spell-check.service.ts:55]
   ↳ The projects holding a file a finding names.
  └─> NxExecutorService.holdersOf(files: readonly string[], roots: readonly string[]): ReadonlySet<string> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:229]
     ↳ Every root whose directory holds a file, so a nested project's parent too.
    └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
       ↳ The roots whose directory holds a file, matched on whole path segments.
      └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**45. `YamlLintService.chargedRoots`** — depth 4 · orphan-root

```text
🚀 YamlLintService.chargedRoots(…): ReadonlySet<string> [integration/src/executors/yaml-lint/yaml-lint.service.ts:48]
   ↳ The projects holding a file an error names.
  └─> NxExecutorService.holdersOf(files: readonly string[], roots: readonly string[]): ReadonlySet<string> [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:229]
     ↳ Every root whose directory holds a file, so a nested project's parent too.
    └─> NxExecutorService.rootsHolding(file: string, roots: readonly string[]): string[] [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:186]
       ↳ The roots whose directory holds a file, matched on whole path segments.
      └─> NxExecutorService.filter(…)(root: string): boolean [projects/common/processes/src/modules/nx/modules/nx-executor/nx-executor.service.ts:189]
```

**46. `BoundBaseToPushCommand.run`** — depth 3 · decorated-method

```text
🚀 BoundBaseToPushCommand.run(): Promise<void> [integration/src/modules/setup-codebase/modules/bound-base-to-push/bound-base-to-push.command.ts:40]
   ↳ Bounds the base, prints what it decided, and sets the exit code.
  └─> BoundBaseToPushService.bound(): BoundBaseReport [integration/src/modules/setup-codebase/modules/bound-base-to-push/bound-base-to-push.service.ts:51]
     ↳ Decides the push's base, and writes a moved one to `GITHUB_ENV` for the later steps of the job.
    └─> BoundBaseToPushService.read(name: "BEFORE" | "GITHUB_ENV" | "NX_BASE" | "NX_HEAD"): string [integration/src/modules/setup-codebase/modules/bound-base-to-push/bound-base-to-push.service.ts:41]
       ↳ Reads one variable, an absent one as empty.
```

**47. `VerifyCodeqlService.anonymous`** — depth 3 · orphan-root

```text
🚀 VerifyCodeqlService.anonymous(milliseconds: number): Promise<void> [integration/src/modules/verify-codeql/verify-codeql.service.ts:294]
  └─> VerifyCodeqlService.delay(milliseconds: number): Promise<void> [integration/src/modules/verify-codeql/verify-codeql.service.ts:55]
     ↳ Waits for the given duration using a timer.
    └─> VerifyCodeqlService.anonymous(resolve: (value: void | PromiseLike<void>) => void): void [integration/src/modules/verify-codeql/verify-codeql.service.ts:56]
```

**48. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [integration/src/integration.main.ts:8]
   ↳ Bootstraps the integration CLI application.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [integration/src/integration.constants.ts:25]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

**49. `DependencyCruiserService.buildCommand`** — depth 2 · orphan-root

```text
🚀 DependencyCruiserService.buildCommand(…): Command [integration/src/executors/dependency-cruiser/dependency-cruiser.service.ts:43]
   ↳ Names each project's `src`, and asks for JSON only to judge.
  └─> DependencyCruiserService.map(…)(root: string): string [integration/src/executors/dependency-cruiser/dependency-cruiser.service.ts:51]
```

**50. `KnipService.buildCommand`** — depth 2 · orphan-root

```text
🚀 KnipService.buildCommand(…): Command [integration/src/executors/knip/knip.service.ts:38]
   ↳ Names each project as a workspace, and asks for JSON only to judge.
  └─> KnipService.flatMap(…)(this: undefined, root: string): string[] [integration/src/executors/knip/knip.service.ts:52]
```

**51. `MarkdownLintService.buildCommand`** — depth 2 · orphan-root

```text
🚀 MarkdownLintService.buildCommand(…): Command [integration/src/executors/markdown-lint/markdown-lint.service.ts:31]
   ↳ Names every Markdown file under each project.
  └─> MarkdownLintService.map(…)(root: string): string [integration/src/executors/markdown-lint/markdown-lint.service.ts:42]
```

**52. `SpellCheckService.buildCommand`** — depth 2 · orphan-root

```text
🚀 SpellCheckService.buildCommand(…): Command [integration/src/executors/spell-check/spell-check.service.ts:36]
   ↳ Names every file cspell reads under each project.
  └─> SpellCheckService.map(…)(root: string): string [integration/src/executors/spell-check/spell-check.service.ts:45]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CommentComparisonService.post` | 8 | `composeComment`, `CommentComparisonService.write`, `buildMarker`, `commentedMessage`, `nothingChangedMessage`, `ExecutionService.describeError`, `isRefused`, `refusedCommentMessage` | `integration/src/modules/comment-comparison/comment-comparison.service.ts:208` |
| `ConventionalConfigService.handleCheckMode` | 8 | `ConventionalConfigValidatorsService.checkSettingsSync`, `ConventionalConfigValidatorsService.checkAllSkillsSync`, `ConventionalConfigValidatorsService.checkAllTemplatesSync`, `ConventionalConfigService.loadReleaseConfig`, `ConventionalConfigValidatorsService.checkReleaseRulesSync`, `ConventionalConfigIoService.getReleaseRulesTypes`, `ConventionalConfigValidatorsService.checkPresetConfigSync`, `ConventionalConfigIoService.getPresetConfigTypes` | `integration/src/modules/synchronization/modules/conventional-config/conventional-config.service.ts:128` |
| `CommentComparisonService.fetchBaseline` | 7 | `ExecutionService.execute`, `buildFindBaselineArguments`, `failedBaseline`, `ExecutionService.stderrOf`, `missingBaseline`, `GithubService.downloadRunArtifact`, `CommentComparisonService.readRepositoryUrl` | `integration/src/modules/comment-comparison/comment-comparison.service.ts:168` |

<details>
<summary>236 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CollectCodometerBaselineService.restorePrevious` | 7 | `ExecutionService.execute`, `buildFindBaselineArguments`, `previousBaselineSkippedMessage`, `ExecutionService.stderrOf`, `GithubService.downloadRunArtifact`, `restoredMessage`, `CollectCodometerBaselineService.findBaselineReports` | `integration/src/modules/comment-comparison/modules/collect-codometer-baseline/collect-codometer-baseline.service.ts:124` |
| `PullRequestScreenshotsService.readState` | 7 | `PullRequestScreenshotsService.request`, `PullRequestScreenshotsService.readCaptures`, `PullRequestScreenshotsService.map(…)`, `PullRequestScreenshotsService.filter(…)`, `PullRequestScreenshotsService.readTree`, `PullRequestScreenshotsService.collectViews`, `PullRequestScreenshotsService.rewriteBody` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:226` |
| `ConventionalConfigService.handleWriteMode` | 7 | `ConventionalConfigValidatorsService.checkSettingsSync`, `ConventionalConfigService.filter(…)`, `ConventionalConfigService.filter(…)`, `ConventionalConfigIoService.writeSettingsSync`, `ConventionalConfigIoService.writeSkillSync`, `ConventionalConfigIoService.writeIssueTemplateSync`, `ConventionalConfigService.syncReleaseConfigIfNeeded` | `integration/src/modules/synchronization/modules/conventional-config/conventional-config.service.ts:184` |
| `TaskDatabaseService.planMerge` | 6 | `TaskDatabaseService.cacheDirectory`, `TaskDatabaseService.directory`, `TaskDatabaseService.list`, `TaskDatabaseService.newest`, `TaskDatabaseService.schemaOf`, `schemaMismatchReason` | `integration/src/modules/task-database/task-database.service.ts:272` |
| `TaskDatabaseService.adopt` | 6 | `TaskDatabaseService.list`, `TaskDatabaseService.planAdoption`, `TaskDatabaseService.discardOthers`, `TaskDatabaseService.rename`, `adoptedMessage`, `TaskDatabaseService.countCachedResults` | `integration/src/modules/task-database/task-database.service.ts:349` |
| `CommentComparisonService.compareAndComment` | 6 | `CommentComparisonService.fetchBaseline`, `describeBaseline`, `CommentComparisonService.compare`, `compareFailedMessage`, `CommentComparisonService.post`, `DescriptionSectionService.remove` | `integration/src/modules/comment-comparison/comment-comparison.service.ts:126` |
| `ImportPrTaskCacheService.import` | 6 | `ImportPrTaskCacheService.read`, `ImportPrTaskCacheService.locate`, `ImportPrTaskCacheService.download`, `importingMessage`, `TaskDatabaseService.merge`, `couldNotImportMessage` | `integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:172` |
| `ConventionalConfigIoService.writeReleaseConfigSync` | 6 | `ConventionalConfigIoService.map(…)`, `ConventionalConfigIoService.filter(…)`, `ConventionalConfigIoService.getReleaseRulesTypes`, `ConventionalConfigIoService.getPresetConfigTypes`, `ConventionalConfigIoService.appendToReleaseRules`, `ConventionalConfigIoService.appendToPresetTypes` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-io/conventional-config-io.service.ts:297` |
| `ConventionalConfigService.runSynchronization` | 6 | `ConventionalConfigService.loadConventionalConfig`, `ConventionalConfigService.map(…)`, `ConventionalConfigIoService.parseSettingsScopes`, `ConventionalConfigService.map(…)`, `ConventionalConfigService.handleCheckMode`, `ConventionalConfigService.handleWriteMode` | `integration/src/modules/synchronization/modules/conventional-config/conventional-config.service.ts:242` |
| `PackageManifestsService.checkPackageManifest` | 6 | `PackageManifestsService.readPackageManifest`, `PackageManifestsService.deriveMetadata`, `PackageManifestsService.compareStringField`, `PackageManifestsService.compareBugsField`, `PackageManifestsService.compareRepositoryField`, `PackageManifestsService.filter(…)` | `integration/src/modules/synchronization/modules/package-manifests/package-manifests.service.ts:125` |
| `SynchronizationCommand.reportResults` | 6 | `SynchronizationCommand.filter(…)`, `SynchronizationCommand.map(…)`, `SynchronizationCommand.filter(…)`, `SynchronizationCommand.map(…)`, `SynchronizationCommand.filter(…)`, `SynchronizationCommand.map(…)` | `integration/src/modules/synchronization/synchronization.command.ts:45` |
| `TaskDatabaseService.checkSource` | 5 | `TaskDatabaseService.list`, `TaskDatabaseService.newest`, `TaskDatabaseService.integrityOf`, `TaskDatabaseService.query`, `TaskDatabaseService.every(…)` | `integration/src/modules/task-database/task-database.service.ts:87` |
| `TaskDatabaseService.mergeRows` | 5 | `TaskDatabaseService.query`, `TaskDatabaseService.copyMissingOutputs`, `TaskDatabaseService.cacheDirectory`, `TaskDatabaseService.insertRows`, `mergedMessage` | `integration/src/modules/task-database/task-database.service.ts:221` |
| `TaskDatabaseService.keep` | 5 | `TaskDatabaseService.list`, `TaskDatabaseService.newest`, `TaskDatabaseService.discardOthers`, `duplicateMessage`, `TaskDatabaseService.map(…)` | `integration/src/modules/task-database/task-database.service.ts:377` |
| `TaskDatabaseService.merge` | 5 | `TaskDatabaseService.checkSource`, `notMergingMessage`, `TaskDatabaseService.planMerge`, `TaskDatabaseService.adoptSource`, `TaskDatabaseService.mergeRows` | `integration/src/modules/task-database/task-database.service.ts:430` |
| `CollectCodometerBaselineService.collect` | 5 | `CollectCodometerBaselineService.restorePrevious`, `CollectCodometerBaselineService.findReports`, `CollectCodometerBaselineService.prune`, `prunedMessage`, `collectedMessage` | `integration/src/modules/comment-comparison/modules/collect-codometer-baseline/collect-codometer-baseline.service.ts:175` |
| `PullRequestScreenshotsService.findFolderProblems` | 5 | `PullRequestScreenshotsService.readCaptures`, `PullRequestScreenshotsService.map(…)`, `PullRequestScreenshotsService.map(…)`, `PullRequestScreenshotsService.filter(…)`, `PullRequestScreenshotsService.findLoneHalves` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:131` |
| `ShareCacheHitsService.uploadAll` | 5 | `ShareCacheHitsService.within`, `ShareCacheHitsService.upload`, `ShareCacheHitsService.filter(…)`, `sharedMessage`, `outOfTimeMessage` | `integration/src/modules/run-affected/modules/share-cache-hits/share-cache-hits.service.ts:75` |
| `RunAffectedService.plan` | 5 | `RunAffectedService.readInputs`, `RunAffectedService.templatesChanged`, `TargetGroupsService.expand`, `RunAffectedService.excluding`, `RunAffectedService.runOf` | `integration/src/modules/run-affected/run-affected.service.ts:208` |
| `RunAffectedCommand.run` | 5 | `RunAffectedService.plan`, `RunAffectedCommand.report`, `templateFilesHeading`, `RunAffectedService.execute`, `RunAffectedCommand.exit` | `integration/src/modules/run-affected/run-affected.command.ts:63` |
| `BoundBaseToPushService.bound` | 5 | `BoundBaseToPushService.read`, `noPreviousTipMessage`, `ExecutionService.execute`, `notAncestorMessage`, `boundingMessage` | `integration/src/modules/setup-codebase/modules/bound-base-to-push/bound-base-to-push.service.ts:51` |
| `ImportPrTaskCacheService.locate` | 5 | `ImportPrTaskCacheService.findPullRequest`, `ImportPrTaskCacheService.require`, `ImportPrTaskCacheService.api`, `artifactQuery`, `noArtifactMessage` | `integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:127` |
| `ConventionalConfigService.syncReleaseConfigIfNeeded` | 5 | `ConventionalConfigService.loadReleaseConfig`, `ConventionalConfigService.filter(…)`, `ConventionalConfigIoService.getReleaseRulesTypes`, `ConventionalConfigIoService.getPresetConfigTypes`, `ConventionalConfigIoService.writeReleaseConfigSync` | `integration/src/modules/synchronization/modules/conventional-config/conventional-config.service.ts:96` |
| `ProjectPortsCommand.synchronizeProject` | 5 | `ProjectPortsCommand.readCurrentPort`, `ProjectPortsCommand.map(…)`, `ProjectPortsCommand.filter(…)`, `ProjectPortsCommand.listFiles`, `ProjectPortsCommand.resolveScope` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:159` |
| `TaskDatabaseService.planAdoption` | 4 | `TaskDatabaseService.readMachineId`, `TaskDatabaseService.newest`, `noSchemaMessage`, `TaskDatabaseService.directory` | `integration/src/modules/task-database/task-database.service.ts:245` |
| `TaskDatabaseService.verify` | 4 | `TaskDatabaseService.list`, `TaskDatabaseService.integrityOf`, `corruptMessage`, `TaskDatabaseService.discard` | `integration/src/modules/task-database/task-database.service.ts:468` |
| `DescriptionSectionService.describeFailure` | 4 | `ExecutionService.stderrOf`, `isRefused`, `refusedMessage`, `failedMessage` | `integration/src/modules/comment-comparison/modules/description-section/description-section.service.ts:32` |
| `DescriptionSectionService.remove` | 4 | `ExecutionService.execute`, `DescriptionSectionService.describeFailure`, `DescriptionSectionService.strip`, `removedMessage` | `integration/src/modules/comment-comparison/modules/description-section/description-section.service.ts:68` |
| `PullRequestScreenshotsService.check` | 4 | `PullRequestScreenshotsService.findFileProblems`, `PullRequestScreenshotsService.isPosted`, `PullRequestScreenshotsService.map(…)`, `PullRequestScreenshotsService.countOf` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:66` |
| `TargetGroupsService.expand` | 4 | `TargetGroupsService.readTargets`, `TargetGroupsService.flatMap(…)`, `TargetGroupsService.map(…)`, `TargetGroupsService.filter(…)` | `integration/src/modules/run-affected/modules/target-groups/target-groups.service.ts:80` |
| `ImportPrTaskCacheService.findPullRequest` | 4 | `ImportPrTaskCacheService.read`, `ImportPrTaskCacheService.require`, `ImportPrTaskCacheService.api`, `untrustedMessage` | `integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:100` |
| `SetupCodebaseCommand.run` | 4 | `SetupCodebaseCommand.boundBase`, `ImportPrTaskCacheService.import`, `TaskDatabaseService.verify`, `TaskDatabaseService.adopt` | `integration/src/modules/setup-codebase/setup-codebase.command.ts:86` |
| `ConventionalConfigIoService.writeSkillSync` | 4 | `ConventionalConfigIoService.map(…)`, `ConventionalConfigIoService.map(…)`, `ConventionalConfigIoService.generateMarkdownTable`, `ConventionalConfigIoService.replaceMarkerContent` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-io/conventional-config-io.service.ts:360` |
| `ConventionalConfigValidatorsService.checkSkillSync` | 4 | `ConventionalConfigIoService.extractMarkerContent`, `ConventionalConfigValidatorsService.validateMarkerValues`, `ConventionalConfigIoService.parseMarkdownTableValues`, `ConventionalConfigValidatorsService.getSourceValuesForMarker` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:243` |
| `PackageManifestsService.checkAll` | 4 | `PackageManifestsService.readRootManifest`, `PackageManifestsService.map(…)`, `PackageManifestsService.filter(…)`, `PackageManifestsService.filter(…)` | `integration/src/modules/synchronization/modules/package-manifests/package-manifests.service.ts:100` |
| `ProjectPortsCommand.findPortProjects` | 4 | `ProjectPortsCommand.filter(…)`, `ProjectPortsCommand.filter(…)`, `ProjectPortsCommand.map(…)`, `ProjectPortsCommand.flatMap(…)` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:86` |
| `SkillDescriptionsService.resolveAuthoredSkillPaths` | 4 | `SkillDescriptionsService.readSkillsLock`, `SkillDescriptionsService.toSorted(…)`, `SkillDescriptionsService.findLocalSkillPaths`, `SkillDescriptionsService.findPublishedSkillPaths` | `integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:140` |
| `VscodeExtensionsCommand.synchronizeDevcontainer` | 4 | `VscodeExtensionsCommand.readDevcontainer`, `VscodeExtensionsCommand.isCurrent`, `VscodeExtensionsCommand.reportDrift`, `VscodeExtensionsCommand.write` | `integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:141` |
| `VerifyCodeqlService.findLatestCodeqlCheck` | 4 | `VerifyCodeqlService.fetchPages`, `VerifyCodeqlService.selectLatestById`, `VerifyCodeqlService.filter(…)`, `VerifyCodeqlService.flatMap(…)` | `integration/src/modules/verify-codeql/verify-codeql.service.ts:161` |
| `VerifyCodeqlService.findLatestCodeqlRun` | 4 | `VerifyCodeqlService.fetchPages`, `VerifyCodeqlService.selectLatestById`, `VerifyCodeqlService.filter(…)`, `VerifyCodeqlService.flatMap(…)` | `integration/src/modules/verify-codeql/verify-codeql.service.ts:182` |
| `VerifyCodeqlService.pollOnce` | 4 | `VerifyCodeqlService.findLatestCodeqlRun`, `VerifyCodeqlService.evaluateCodeqlRun`, `VerifyCodeqlService.findLatestCodeqlCheck`, `VerifyCodeqlService.evaluateCodeqlCheck` | `integration/src/modules/verify-codeql/verify-codeql.service.ts:199` |
| `DependencyCruiserService.chargedRoots` | 4 | `NxExecutorService.parseReport`, `DependencyCruiserService.map(…)`, `DependencyCruiserService.filter(…)`, `NxExecutorService.ownersOf` | `integration/src/executors/dependency-cruiser/dependency-cruiser.service.ts:59` |
| `dependencyCruiserBatchExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runBatch`, `DependencyCruiserService.constructor` | `integration/src/executors/dependency-cruiser/batch-executor.ts:11` |
| `dependencyCruiserExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runProject`, `DependencyCruiserService.constructor` | `integration/src/executors/dependency-cruiser/executor.ts:11` |
| `knipBatchExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runBatch`, `KnipService.constructor` | `integration/src/executors/knip/batch-executor.ts:11` |
| `knipExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runProject`, `KnipService.constructor` | `integration/src/executors/knip/executor.ts:11` |
| `markdownLintBatchExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runBatch`, `MarkdownLintService.constructor` | `integration/src/executors/markdown-lint/batch-executor.ts:11` |
| `markdownLintExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runProject`, `MarkdownLintService.constructor` | `integration/src/executors/markdown-lint/executor.ts:11` |
| `oxfmtBatchExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runBatch`, `OxfmtService.constructor` | `integration/src/executors/oxfmt/batch-executor.ts:11` |
| `oxfmtExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runProject`, `OxfmtService.constructor` | `integration/src/executors/oxfmt/executor.ts:11` |
| `OxlintService.chargedRoots` | 4 | `NxExecutorService.parseReport`, `OxlintService.map(…)`, `OxlintService.filter(…)`, `NxExecutorService.ownersOf` | `integration/src/executors/oxlint/oxlint.service.ts:61` |
| `oxlintBatchExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runBatch`, `OxlintService.constructor` | `integration/src/executors/oxlint/batch-executor.ts:11` |
| `oxlintExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runProject`, `OxlintService.constructor` | `integration/src/executors/oxlint/executor.ts:11` |
| `spellCheckBatchExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runBatch`, `SpellCheckService.constructor` | `integration/src/executors/spell-check/batch-executor.ts:11` |
| `spellCheckExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runProject`, `SpellCheckService.constructor` | `integration/src/executors/spell-check/executor.ts:11` |
| `yamlLintBatchExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runBatch`, `YamlLintService.constructor` | `integration/src/executors/yaml-lint/batch-executor.ts:11` |
| `yamlLintExecutor` | 4 | `NxExecutorService.constructor`, `ExecutionService.constructor`, `NxExecutorService.runProject`, `YamlLintService.constructor` | `integration/src/executors/yaml-lint/executor.ts:11` |
| `TaskDatabaseService.adoptSource` | 3 | `TaskDatabaseService.cacheDirectory`, `TaskDatabaseService.directory`, `nothingToMergeIntoMessage` | `integration/src/modules/task-database/task-database.service.ts:67` |
| `CommentComparisonService.readRequest` | 3 | `CommentComparisonService.find(…)`, `unknownToolMessage`, `ExecutionService.execute` | `integration/src/modules/comment-comparison/comment-comparison.service.ts:247` |
| `CommentComparisonService.write` | 3 | `GithubService.findComment`, `ExecutionService.requireSuccess`, `GithubService.upsertComment` | `integration/src/modules/comment-comparison/comment-comparison.service.ts:281` |
| `PullRequestScreenshotsService.findFileProblems` | 3 | `PullRequestScreenshotsService.findFolderProblems`, `PullRequestScreenshotsService.findLoneHalves`, `PullRequestScreenshotsService.findRepeatedSides` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:118` |
| `PullRequestScreenshotsService.readCaptures` | 3 | `PullRequestScreenshotsService.flatMap(…)`, `PullRequestScreenshotsService.toSorted(…)`, `PullRequestScreenshotsService.filter(…)` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:202` |
| `PullRequestScreenshotsService.runGithub` | 3 | `ExecutionService.execute`, `requestFailedMessage`, `ExecutionService.stderrOf` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:299` |
| `PullRequestScreenshotsService.synchronize` | 3 | `PullRequestScreenshotsService.readState`, `PullRequestScreenshotsService.post`, `PullRequestScreenshotsService.check` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:326` |
| `ShareCacheHitsService.share` | 3 | `TaskDatabaseService.listCacheHits`, `ShareCacheHitsService.uploadAll`, `ShareCacheHitsService.warning` | `integration/src/modules/run-affected/modules/share-cache-hits/share-cache-hits.service.ts:153` |
| `RunAffectedService.excluding` | 3 | `RunAffectedService.filter(…)`, `RunAffectedService.map(…)`, `RunAffectedService.filter(…)` | `integration/src/modules/run-affected/run-affected.service.ts:53` |
| `RunAffectedService.listChangedFiles` | 3 | `ExecutionService.execute`, `ExecutionService.stderrOf`, `RunAffectedService.filter(…)` | `integration/src/modules/run-affected/run-affected.service.ts:71` |
| `RunAffectedService.execute` | 3 | `RunAffectedService.sharesCacheHits`, `RunAffectedService.runAll`, `ShareCacheHitsService.share` | `integration/src/modules/run-affected/run-affected.service.ts:192` |
| `ConventionalConfigIoService.writeIssueTemplateSync` | 3 | `ConventionalConfigIoService.writeIssueTemplateDropdown`, `ConventionalConfigIoService.map(…)`, `ConventionalConfigIoService.map(…)` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-io/conventional-config-io.service.ts:265` |
| `ConventionalConfigValidatorsService.checkIssueTemplateSync` | 3 | `ConventionalConfigValidatorsService.getSourceValuesForMarker`, `ConventionalConfigIoService.parseIssueTemplateDropdown`, `ConventionalConfigValidatorsService.validateMarkerValues` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:135` |
| `DevcontainerConfigurationCommand.applySync` | 3 | `DevcontainerConfigurationCommand.syncVerbatimFields`, `DevcontainerConfigurationCommand.preserveRemoteEnvironment`, `DevcontainerConfigurationCommand.syncFeatures` | `integration/src/modules/synchronization/modules/devcontainer-configuration/devcontainer-configuration.command.ts:62` |
| `DevcontainerConfigurationCommand.synchronize` | 3 | `DevcontainerConfigurationCommand.applySync`, `DevcontainerConfigurationCommand.check`, `DevcontainerConfigurationCommand.writeWhenDrifted` | `integration/src/modules/synchronization/modules/devcontainer-configuration/devcontainer-configuration.command.ts:279` |
| `PackageManifestsService.writePackageManifest` | 3 | `PackageManifestsService.readPackageManifest`, `PackageManifestsService.deriveMetadata`, `PackageManifestsService.sortKeys` | `integration/src/modules/synchronization/modules/package-manifests/package-manifests.service.ts:218` |
| `PackageManifestsCommand.synchronize` | 3 | `PackageManifestsService.writeAll`, `PackageManifestsService.checkAll`, `PackageManifestsCommand.map(…)` | `integration/src/modules/synchronization/modules/package-manifests/package-manifests.command.ts:68` |
| `ProjectPortsCommand.findProjectDirectories` | 3 | `ProjectPortsCommand.filter(…)`, `ProjectPortsCommand.map(…)`, `ProjectPortsCommand.filter(…)` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:104` |
| `ProjectPortsCommand.synchronize` | 3 | `ProjectPortsCommand.findPortProjects`, `ProjectPortsCommand.verifyDistinctPorts`, `ProjectPortsCommand.map(…)` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:258` |
| `ReadmeProjectsCommand.synchronize` | 3 | `ReadmeProjectsService.resolveWorkspaceProjectPaths`, `ReadmeProjectsService.readRootReadme`, `ReadmeProjectsService.findUndocumentedProjectPaths` | `integration/src/modules/synchronization/modules/readme-projects/readme-projects.command.ts:56` |
| `SkillDescriptionsService.findLocalSkillPaths` | 3 | `SkillDescriptionsService.filter(…)`, `SkillDescriptionsService.map(…)`, `SkillDescriptionsService.filter(…)` | `integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:44` |
| `SkillExclusionsCommand.writeSync` | 3 | `SkillExclusionsCommand.readExclusionFile`, `SkillExclusionsCommand.renderBlock`, `SkillExclusionsCommand.map(…)` | `integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:140` |
| `SkillExclusionsCommand.synchronize` | 3 | `SkillExclusionsCommand.readInputs`, `SkillExclusionsCommand.writeSync`, `SkillExclusionsCommand.findStaleFiles` | `integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:176` |
| `SkillDescriptionsCommand.synchronize` | 3 | `SkillDescriptionsService.resolveAuthoredSkillPaths`, `SkillDescriptionsService.findOverlongDescriptions`, `SkillDescriptionsService.measureTotalCharacters` | `integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.command.ts:60` |
| `VerifyCodeqlService.verify` | 3 | `VerifyCodeqlService.readInputs`, `VerifyCodeqlService.pollUntilSettled`, `VerifyCodeqlService.resolveSettings` | `integration/src/modules/verify-codeql/verify-codeql.service.ts:320` |
| `KnipService.chargedRoots` | 3 | `NxExecutorService.parseReport`, `KnipService.map(…)`, `NxExecutorService.ownersOf` | `integration/src/executors/knip/knip.service.ts:57` |
| `TaskDatabaseService.list` | 2 | `TaskDatabaseService.map(…)`, `TaskDatabaseService.filter(…)` | `integration/src/modules/task-database/task-database.service.ts:205` |
| `TaskDatabaseService.listCacheHits` | 2 | `TaskDatabaseService.flatMap(…)`, `TaskDatabaseService.list` | `integration/src/modules/task-database/task-database.service.ts:402` |
| `CleanupCodebaseCommand.run` | 2 | `TaskDatabaseService.verify`, `TaskDatabaseService.keep` | `integration/src/modules/cleanup-codebase/cleanup-codebase.command.ts:45` |
| `composeComment` | 2 | `unchangedComment`, `fitReport` | `integration/src/modules/comment-comparison/comment-comparison.constants.ts:164` |
| `DescriptionSectionService.strip` | 2 | `DescriptionSectionService.replace(…)`, `buildSectionPattern` | `integration/src/modules/comment-comparison/modules/description-section/description-section.service.ts:44` |
| `CommentComparisonService.buildCompareArguments` | 2 | `CommentComparisonService.readRepositoryUrl`, `maximumReportCharacters` | `integration/src/modules/comment-comparison/comment-comparison.service.ts:78` |
| `CommentComparisonService.compare` | 2 | `NxService.run`, `CommentComparisonService.buildCompareArguments` | `integration/src/modules/comment-comparison/comment-comparison.service.ts:108` |
| `CommentComparisonService.comment` | 2 | `CommentComparisonService.readRequest`, `CommentComparisonService.compareAndComment` | `integration/src/modules/comment-comparison/comment-comparison.service.ts:303` |
| `CollectCodometerBaselineService.findReports` | 2 | `CollectCodometerBaselineService.toSorted(…)`, `CollectCodometerBaselineService.isProjectReport` | `integration/src/modules/comment-comparison/modules/collect-codometer-baseline/collect-codometer-baseline.service.ts:66` |
| `CollectCodometerBaselineService.prune` | 2 | `CollectCodometerBaselineService.findBaselineReports`, `CollectCodometerBaselineService.isProjectReport` | `integration/src/modules/comment-comparison/modules/collect-codometer-baseline/collect-codometer-baseline.service.ts:102` |
| `PullRequestScreenshotsService.collectViews` | 2 | `PullRequestScreenshotsService.map(…)`, `PullRequestScreenshotsService.filter(…)` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:90` |
| `PullRequestScreenshotsService.map(…)` | 2 | `PullRequestScreenshotsService.find(…)`, `PullRequestScreenshotsService.addressOf` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:96` |
| `PullRequestScreenshotsService.findLoneHalves` | 2 | `PullRequestScreenshotsService.map(…)`, `PullRequestScreenshotsService.filter(…)` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:144` |
| `PullRequestScreenshotsService.findRepeatedSides` | 2 | `PullRequestScreenshotsService.map(…)`, `PullRequestScreenshotsService.filter(…)` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:157` |
| `PullRequestScreenshotsService.post` | 2 | `PullRequestScreenshotsService.runGithub`, `PullRequestScreenshotsService.countOf` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:188` |
| `PullRequestScreenshotsService.readTree` | 2 | `PullRequestScreenshotsService.filter(…)`, `PullRequestScreenshotsService.request` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:251` |
| `TargetGroupsService.readTargets` | 2 | `NxService.graph`, `TargetGroupsService.map(…)` | `integration/src/modules/run-affected/modules/target-groups/target-groups.service.ts:51` |
| `TargetGroupsService.filter(…)` | 2 | `TargetGroupsService.some(…)`, `TargetGroupsService.some(…)` | `integration/src/modules/run-affected/modules/target-groups/target-groups.service.ts:88` |
| `RunAffectedService.templatesChanged` | 2 | `RunAffectedService.listChangedFiles`, `RunAffectedService.filter(…)` | `integration/src/modules/run-affected/run-affected.service.ts:168` |
| `ImportPrTaskCacheService.api` | 2 | `ExecutionService.execute`, `ExecutionService.stderrOf` | `integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:57` |
| `ImportPrTaskCacheService.download` | 2 | `ExecutionService.execute`, `ExecutionService.stderrOf` | `integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.service.ts:68` |
| `SynchronizationService.resolveSynchronizationModeOrExit` | 2 | `SynchronizationService.resolveModeValue`, `SynchronizationService.exitInvalidMode` | `integration/src/modules/synchronization/synchronization.service.ts:59` |
| `ConventionalConfigIoService.getReleaseRulesTypes` | 2 | `ConventionalConfigIoService.filter(…)`, `ConventionalConfigIoService.map(…)` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-io/conventional-config-io.service.ts:191` |
| `ConventionalConfigValidatorsService.getSourceValuesForMarker` | 2 | `ConventionalConfigValidatorsService.map(…)`, `ConventionalConfigValidatorsService.map(…)` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:41` |
| `ConventionalConfigCommand.run` | 2 | `SynchronizationService.resolveSynchronizationModeOrExit`, `ConventionalConfigCommand.synchronize` | `integration/src/modules/synchronization/modules/conventional-config/conventional-config.command.ts:54` |
| `DevcontainerConfigurationCommand.check` | 2 | `DevcontainerConfigurationCommand.isCurrent`, `DevcontainerConfigurationCommand.reportDifferences` | `integration/src/modules/synchronization/modules/devcontainer-configuration/devcontainer-configuration.command.ts:83` |
| `DevcontainerConfigurationCommand.writeWhenDrifted` | 2 | `DevcontainerConfigurationCommand.isCurrent`, `DevcontainerConfigurationCommand.write` | `integration/src/modules/synchronization/modules/devcontainer-configuration/devcontainer-configuration.command.ts:236` |
| `DevcontainerConfigurationCommand.run` | 2 | `SynchronizationService.resolveSynchronizationModeOrExit`, `DevcontainerConfigurationCommand.synchronize` | `integration/src/modules/synchronization/modules/devcontainer-configuration/devcontainer-configuration.command.ts:260` |
| `PackageManifestsService.writeAll` | 2 | `PackageManifestsService.readRootManifest`, `PackageManifestsService.writePackageManifest` | `integration/src/modules/synchronization/modules/package-manifests/package-manifests.service.ts:205` |
| `PackageManifestsCommand.run` | 2 | `SynchronizationService.resolveSynchronizationModeOrExit`, `PackageManifestsCommand.synchronize` | `integration/src/modules/synchronization/modules/package-manifests/package-manifests.command.ts:52` |
| `ProjectPortsCommand.describeProject` | 2 | `ProjectPortsCommand.find(…)`, `ProjectPortsService.textToPort` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:63` |
| `ProjectPortsCommand.flatMap(…)` | 2 | `ProjectPortsCommand.isProject`, `ProjectPortsCommand.findProjectDirectories` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:92` |
| `ProjectPortsCommand.run` | 2 | `SynchronizationService.resolveSynchronizationModeOrExit`, `ProjectPortsCommand.synchronize` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:239` |
| `ReadmeProjectsService.resolveWorkspaceProjectPaths` | 2 | `ReadmeProjectsService.findRootProjectPaths`, `ReadmeProjectsService.findProjectPaths` | `integration/src/modules/synchronization/modules/readme-projects/readme-projects.service.ts:110` |
| `AgentInstructionsService.findUnlinkedProjects` | 2 | `AgentInstructionsService.filter(…)`, `ReadmeProjectsService.resolveWorkspaceProjectPaths` | `integration/src/modules/synchronization/modules/readme-projects/modules/agent-instructions/agent-instructions.service.ts:60` |
| `AgentInstructionsCommand.run` | 2 | `SynchronizationService.resolveSynchronizationModeOrExit`, `AgentInstructionsCommand.synchronize` | `integration/src/modules/synchronization/modules/readme-projects/modules/agent-instructions/agent-instructions.command.ts:54` |
| `AgentInstructionsCommand.synchronize` | 2 | `AgentInstructionsService.findUnlinkedProjects`, `AgentInstructionsService.linkProjects` | `integration/src/modules/synchronization/modules/readme-projects/modules/agent-instructions/agent-instructions.command.ts:68` |
| `CatalogManifestsService.resolveWorkspaceManifestPaths` | 2 | `CatalogManifestsService.map(…)`, `ReadmeProjectsService.resolveWorkspaceProjectPaths` | `integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.service.ts:53` |
| `CatalogManifestsCommand.synchronize` | 2 | `CatalogManifestsService.resolveWorkspaceManifestPaths`, `CatalogManifestsCommand.flatMap(…)` | `integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.command.ts:57` |
| `CatalogManifestsCommand.flatMap(…)` | 2 | `CatalogManifestsService.validateManifestDependencies`, `CatalogManifestsService.readManifest` | `integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.command.ts:63` |
| `SkillDescriptionsService.findPublishedSkillPaths` | 2 | `SkillDescriptionsService.filter(…)`, `SkillDescriptionsService.map(…)` | `integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:57` |
| `SkillDescriptionsService.findOverlongDescriptions` | 2 | `SkillDescriptionsService.filter(…)`, `SkillDescriptionsService.map(…)` | `integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:86` |
| `SkillDescriptionsService.map(…)` | 2 | `SkillDescriptionsService.countWords`, `SkillDescriptionsService.readDescription` | `integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:91` |
| `SkillExclusionsCommand.findStaleFiles` | 2 | `SkillExclusionsCommand.map(…)`, `SkillExclusionsCommand.filter(…)` | `integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:66` |
| `SkillExclusionsCommand.filter(…)` | 2 | `SkillExclusionsCommand.readExclusionFile`, `SkillExclusionsCommand.renderBlock` | `integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:67` |
| `SkillExclusionsCommand.readExclusionFile` | 2 | `SkillExclusionsCommand.renderStartMarker`, `SkillExclusionsCommand.renderEndMarker` | `integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:75` |
| `SkillExclusionsCommand.readInputs` | 2 | `SkillDescriptionsService.readSkillsLock`, `SkillExclusionsCommand.toSorted(…)` | `integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:108` |
| `SkillExclusionsCommand.run` | 2 | `SynchronizationService.resolveSynchronizationModeOrExit`, `SkillExclusionsCommand.synchronize` | `integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:161` |
| `VscodeExtensionsCommand.run` | 2 | `SynchronizationService.resolveSynchronizationModeOrExit`, `VscodeExtensionsCommand.synchronize` | `integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:189` |
| `SynchronizationCommand.run` | 2 | `SynchronizationService.resolveSynchronizationModeOrExit`, `SynchronizationCommand.synchronize` | `integration/src/modules/synchronization/synchronization.command.ts:86` |
| `VerifyCodeqlService.fetchPages` | 2 | `ExecutionService.execute`, `ExecutionService.stderrOf` | `integration/src/modules/verify-codeql/verify-codeql.service.ts:144` |
| `MarkdownLintService.chargedRoots` | 2 | `NxExecutorService.holdersOf`, `MarkdownLintService.from(…)` | `integration/src/executors/markdown-lint/markdown-lint.service.ts:47` |
| `OxfmtService.chargedRoots` | 2 | `NxExecutorService.holdersOf`, `OxfmtService.map(…)` | `integration/src/executors/oxfmt/oxfmt.service.ts:51` |
| `SpellCheckService.chargedRoots` | 2 | `NxExecutorService.holdersOf`, `SpellCheckService.from(…)` | `integration/src/executors/spell-check/spell-check.service.ts:55` |
| `YamlLintService.chargedRoots` | 2 | `NxExecutorService.holdersOf`, `YamlLintService.from(…)` | `integration/src/executors/yaml-lint/yaml-lint.service.ts:48` |
| `TaskDatabaseService.countCachedResults` | 1 | `TaskDatabaseService.query` | `integration/src/modules/task-database/task-database.service.ts:140` |
| `TaskDatabaseService.discardOthers` | 1 | `TaskDatabaseService.discard` | `integration/src/modules/task-database/task-database.service.ts:163` |
| `TaskDatabaseService.integrityOf` | 1 | `TaskDatabaseService.query` | `integration/src/modules/task-database/task-database.service.ts:193` |
| `TaskDatabaseService.newest` | 1 | `TaskDatabaseService.reduce(…)` | `integration/src/modules/task-database/task-database.service.ts:236` |
| `TaskDatabaseService.readMachineId` | 1 | `TaskDatabaseService.filter(…)` | `integration/src/modules/task-database/task-database.service.ts:313` |
| `TaskDatabaseService.flatMap(…)` | 1 | `TaskDatabaseService.map(…)` | `integration/src/modules/task-database/task-database.service.ts:409` |
| `unknownToolMessage` | 1 | `map(…)` | `integration/src/modules/comment-comparison/comment-comparison.constants.ts:129` |
| `maximumReportCharacters` | 1 | `buildMarker` | `integration/src/modules/comment-comparison/comment-comparison.constants.ts:140` |
| `fitReport` | 1 | `maximumReportCharacters` | `integration/src/modules/comment-comparison/comment-comparison.constants.ts:147` |
| `CommentComparisonCommand.run` | 1 | `CommentComparisonService.comment` | `integration/src/modules/comment-comparison/comment-comparison.command.ts:40` |
| `CollectCodometerBaselineService.findBaselineReports` | 1 | `CollectCodometerBaselineService.flatMap(…)` | `integration/src/modules/comment-comparison/modules/collect-codometer-baseline/collect-codometer-baseline.service.ts:51` |
| `CollectCodometerBaselineService.flatMap(…)` | 1 | `CollectCodometerBaselineService.findBaselineReports` | `integration/src/modules/comment-comparison/modules/collect-codometer-baseline/collect-codometer-baseline.service.ts:54` |
| `CollectCodometerBaselineCommand.run` | 1 | `CollectCodometerBaselineService.collect` | `integration/src/modules/comment-comparison/modules/collect-codometer-baseline/collect-codometer-baseline.command.ts:42` |
| `PullRequestScreenshotsService.map(…)` | 1 | `layoutMessage` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:138` |
| `PullRequestScreenshotsService.filter(…)` | 1 | `PullRequestScreenshotsService.some(…)` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:147` |
| `PullRequestScreenshotsService.map(…)` | 1 | `missingAfterMessage` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:153` |
| `PullRequestScreenshotsService.filter(…)` | 1 | `PullRequestScreenshotsService.some(…)` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:159` |
| `PullRequestScreenshotsService.map(…)` | 1 | `repeatedSideMessage` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:169` |
| `PullRequestScreenshotsService.flatMap(…)` | 1 | `PullRequestScreenshotsService.nameOf` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:208` |
| `PullRequestScreenshotsService.request` | 1 | `PullRequestScreenshotsService.runGithub` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:273` |
| `PullRequestScreenshotsService.rewriteBody` | 1 | `PullRequestScreenshotsService.map(…)` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:281` |
| `PullRequestScreenshotsService.map(…)` | 1 | `PullRequestScreenshotsService.renderView` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.service.ts:292` |
| `PullRequestScreenshotsCommand.run` | 1 | `PullRequestScreenshotsService.synchronize` | `integration/src/modules/pull-request-screenshots/pull-request-screenshots.command.ts:42` |
| `ShareCacheHitsService.upload` | 1 | `ShareCacheHitsService.warning` | `integration/src/modules/run-affected/modules/share-cache-hits/share-cache-hits.service.ts:55` |
| `ShareCacheHitsService.within` | 1 | `ShareCacheHitsService.anonymous` | `integration/src/modules/run-affected/modules/share-cache-hits/share-cache-hits.service.ts:131` |
| `TargetGroupsService.membersOf` | 1 | `TargetGroupsService.flatMap(…)` | `integration/src/modules/run-affected/modules/target-groups/target-groups.service.ts:35` |
| `TargetGroupsService.flatMap(…)` | 1 | `TargetGroupsService.filter(…)` | `integration/src/modules/run-affected/modules/target-groups/target-groups.service.ts:36` |
| `TargetGroupsService.flatMap(…)` | 1 | `TargetGroupsService.membersOf` | `integration/src/modules/run-affected/modules/target-groups/target-groups.service.ts:84` |
| `RunAffectedService.readInputs` | 1 | `RunAffectedService.filter(…)` | `integration/src/modules/run-affected/run-affected.service.ts:99` |
| `RunAffectedService.runAll` | 1 | `ExecutionService.execute` | `integration/src/modules/run-affected/run-affected.service.ts:125` |
| `RunAffectedCommand.exit` | 1 | `RunAffectedCommand.anonymous` | `integration/src/modules/run-affected/run-affected.command.ts:38` |
| `RunAffectedCommand.anonymous` | 1 | `RunAffectedCommand.write(…)` | `integration/src/modules/run-affected/run-affected.command.ts:40` |
| `BoundBaseToPushCommand.run` | 1 | `BoundBaseToPushService.bound` | `integration/src/modules/setup-codebase/modules/bound-base-to-push/bound-base-to-push.command.ts:40` |
| `ImportPrTaskCacheCommand.run` | 1 | `ImportPrTaskCacheService.import` | `integration/src/modules/setup-codebase/modules/import-pr-task-cache/import-pr-task-cache.command.ts:42` |
| `SetupCodebaseCommand.boundBase` | 1 | `BoundBaseToPushService.bound` | `integration/src/modules/setup-codebase/setup-codebase.command.ts:57` |
| `SynchronizationService.resolveModeValue` | 1 | `SynchronizationService.isSynchronizationMode` | `integration/src/modules/synchronization/synchronization.service.ts:40` |
| `ConventionalConfigIoService.writeIssueTemplateDropdown` | 1 | `ConventionalConfigIoService.generateYamlDropdownOptions` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-io/conventional-config-io.service.ts:62` |
| `ConventionalConfigIoService.appendToPresetTypes` | 1 | `ConventionalConfigIoService.capitalize` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-io/conventional-config-io.service.ts:86` |
| `ConventionalConfigIoService.appendToReleaseRules` | 1 | `ConventionalConfigIoService.map(…)` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-io/conventional-config-io.service.ts:117` |
| `ConventionalConfigIoService.formatScopesForSettings` | 1 | `ConventionalConfigIoService.map(…)` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-io/conventional-config-io.service.ts:148` |
| `ConventionalConfigIoService.generateYamlDropdownOptions` | 1 | `ConventionalConfigIoService.map(…)` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-io/conventional-config-io.service.ts:177` |
| `ConventionalConfigIoService.getPresetConfigTypes` | 1 | `ConventionalConfigIoService.map(…)` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-io/conventional-config-io.service.ts:184` |
| `ConventionalConfigIoService.writeSettingsSync` | 1 | `ConventionalConfigIoService.formatScopesForSettings` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-io/conventional-config-io.service.ts:334` |
| `ConventionalConfigValidatorsService.validateMarkerValues` | 1 | `ConventionalConfigValidatorsService.showDifference` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:73` |
| `ConventionalConfigValidatorsService.checkAllSkillsSync` | 1 | `ConventionalConfigValidatorsService.checkSkillSync` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:105` |
| `ConventionalConfigValidatorsService.checkAllTemplatesSync` | 1 | `ConventionalConfigValidatorsService.checkIssueTemplateSync` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:119` |
| `ConventionalConfigValidatorsService.checkReleaseRulesSync` | 1 | `ConventionalConfigValidatorsService.filter(…)` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:194` |
| `ConventionalConfigValidatorsService.checkSettingsSync` | 1 | `ConventionalConfigValidatorsService.showDifference` | `integration/src/modules/synchronization/modules/conventional-config/modules/conventional-config-validators/conventional-config-validators.service.ts:219` |
| `ConventionalConfigService.filter(…)` | 1 | `ConventionalConfigValidatorsService.checkSkillSync` | `integration/src/modules/synchronization/modules/conventional-config/conventional-config.service.ts:192` |
| `ConventionalConfigService.filter(…)` | 1 | `ConventionalConfigValidatorsService.checkIssueTemplateSync` | `integration/src/modules/synchronization/modules/conventional-config/conventional-config.service.ts:199` |
| `ConventionalConfigCommand.synchronize` | 1 | `ConventionalConfigService.runSynchronization` | `integration/src/modules/synchronization/modules/conventional-config/conventional-config.command.ts:73` |
| `DevcontainerConfigurationCommand.syncFeatures` | 1 | `DevcontainerConfigurationCommand.isDockerFeatureKey` | `integration/src/modules/synchronization/modules/devcontainer-configuration/devcontainer-configuration.command.ts:178` |
| `LockfileService.runFrozenInstall` | 1 | `ExecutionService.execute` | `integration/src/modules/synchronization/modules/lockfile/lockfile.service.ts:34` |
| `LockfileService.checkLockfile` | 1 | `LockfileService.runFrozenInstall` | `integration/src/modules/synchronization/modules/lockfile/lockfile.service.ts:58` |
| `LockfileCommand.run` | 1 | `LockfileCommand.synchronize` | `integration/src/modules/synchronization/modules/lockfile/lockfile.command.ts:55` |
| `LockfileCommand.synchronize` | 1 | `LockfileService.checkLockfile` | `integration/src/modules/synchronization/modules/lockfile/lockfile.command.ts:62` |
| `PackageManifestsService.sortKeys` | 1 | `PackageManifestsService.toSorted(…)` | `integration/src/modules/synchronization/modules/package-manifests/package-manifests.service.ts:83` |
| `PackageManifestsService.map(…)` | 1 | `PackageManifestsService.checkPackageManifest` | `integration/src/modules/synchronization/modules/package-manifests/package-manifests.service.ts:102` |
| `ProjectPortsService.replacePort` | 1 | `ProjectPortsService.map(…)` | `integration/src/modules/synchronization/modules/project-ports/project-ports.service.ts:34` |
| `ProjectPortsCommand.map(…)` | 1 | `ProjectPortsCommand.describeProject` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:99` |
| `ProjectPortsCommand.filter(…)` | 1 | `ProjectPortsCommand.isProject` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:108` |
| `ProjectPortsCommand.listFiles` | 1 | `ProjectPortsCommand.flatMap(…)` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:117` |
| `ProjectPortsCommand.flatMap(…)` | 1 | `ProjectPortsCommand.listFiles` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:118` |
| `ProjectPortsCommand.filter(…)` | 1 | `ProjectPortsService.replacePort` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:191` |
| `ProjectPortsCommand.verifyDistinctPorts` | 1 | `ProjectPortsCommand.filter(…)` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:216` |
| `ProjectPortsCommand.map(…)` | 1 | `ProjectPortsCommand.synchronizeProject` | `integration/src/modules/synchronization/modules/project-ports/project-ports.command.ts:266` |
| `ReadmeProjectsService.findUndocumentedProjectPaths` | 1 | `ReadmeProjectsService.filter(…)` | `integration/src/modules/synchronization/modules/readme-projects/readme-projects.service.ts:95` |
| `AgentInstructionsService.filter(…)` | 1 | `AgentInstructionsService.isLinked` | `integration/src/modules/synchronization/modules/readme-projects/modules/agent-instructions/agent-instructions.service.ts:64` |
| `AgentInstructionsService.linkProjects` | 1 | `AgentInstructionsService.isOccupied` | `integration/src/modules/synchronization/modules/readme-projects/modules/agent-instructions/agent-instructions.service.ts:76` |
| `ReadmeProjectsCommand.run` | 1 | `ReadmeProjectsCommand.synchronize` | `integration/src/modules/synchronization/modules/readme-projects/readme-projects.command.ts:49` |
| `CatalogManifestsService.isInternalWorkspaceDependency` | 1 | `CatalogManifestsService.some(…)` | `integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.service.ts:39` |
| `CatalogManifestsService.validateManifestDependencies` | 1 | `CatalogManifestsService.isInternalWorkspaceDependency` | `integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.service.ts:65` |
| `CatalogManifestsCommand.run` | 1 | `CatalogManifestsCommand.synchronize` | `integration/src/modules/synchronization/modules/readme-projects/modules/catalog-manifests/catalog-manifests.command.ts:50` |
| `SkillDescriptionsService.countWords` | 1 | `SkillDescriptionsService.filter(…)` | `integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:81` |
| `SkillDescriptionsService.measureTotalCharacters` | 1 | `SkillDescriptionsService.reduce(…)` | `integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:99` |
| `SkillDescriptionsService.reduce(…)` | 1 | `SkillDescriptionsService.readDescription` | `integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.service.ts:104` |
| `SkillExclusionsCommand.renderBlock` | 1 | `SkillExclusionsCommand.map(…)` | `integration/src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions/skill-exclusions.command.ts:120` |
| `SkillDescriptionsCommand.run` | 1 | `SkillDescriptionsCommand.synchronize` | `integration/src/modules/synchronization/modules/skill-descriptions/skill-descriptions.command.ts:53` |
| `VscodeExtensionsCommand.isCurrent` | 1 | `VscodeExtensionsCommand.hasSameEntries` | `integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:69` |
| `VscodeExtensionsCommand.reportDifferences` | 1 | `VscodeExtensionsCommand.hasSameEntries` | `integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:97` |
| `VscodeExtensionsCommand.reportDrift` | 1 | `VscodeExtensionsCommand.reportDifferences` | `integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:111` |
| `VscodeExtensionsCommand.synchronize` | 1 | `VscodeExtensionsCommand.map(…)` | `integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:208` |
| `VscodeExtensionsCommand.map(…)` | 1 | `VscodeExtensionsCommand.synchronizeDevcontainer` | `integration/src/modules/synchronization/modules/vscode-extensions/vscode-extensions.command.ts:215` |
| `SynchronizationCommand.synchronize` | 1 | `SynchronizationCommand.reportResults` | `integration/src/modules/synchronization/synchronization.command.ts:105` |
| `AdoptTaskDatabaseCommand.run` | 1 | `TaskDatabaseService.adopt` | `integration/src/modules/task-database/modules/adopt-task-database/adopt-task-database.command.ts:42` |
| `KeepTaskDatabaseCommand.run` | 1 | `TaskDatabaseService.keep` | `integration/src/modules/task-database/modules/keep-task-database/keep-task-database.command.ts:41` |
| `MergeTaskCacheCommand.run` | 1 | `TaskDatabaseService.merge` | `integration/src/modules/task-database/modules/merge-task-cache/merge-task-cache.command.ts:44` |
| `VerifyTaskDatabaseCommand.run` | 1 | `TaskDatabaseService.verify` | `integration/src/modules/task-database/modules/verify-task-database/verify-task-database.command.ts:39` |
| `VerifyCodeqlService.delay` | 1 | `VerifyCodeqlService.anonymous` | `integration/src/modules/verify-codeql/verify-codeql.service.ts:55` |
| `VerifyCodeqlService.evaluateCodeqlCheck` | 1 | `VerifyCodeqlService.evaluateCompletedCheck` | `integration/src/modules/verify-codeql/verify-codeql.service.ts:62` |
| `VerifyCodeqlService.pollUntilSettled` | 1 | `VerifyCodeqlService.pollOnce` | `integration/src/modules/verify-codeql/verify-codeql.service.ts:229` |
| `VerifyCodeqlService.anonymous` | 1 | `VerifyCodeqlService.delay` | `integration/src/modules/verify-codeql/verify-codeql.service.ts:294` |
| `VerifyCodeqlCommand.run` | 1 | `VerifyCodeqlService.verify` | `integration/src/modules/verify-codeql/verify-codeql.command.ts:39` |
| `main` | 1 | `createCommandFactoryOptions` | `integration/src/integration.main.ts:8` |
| `DependencyCruiserService.buildCommand` | 1 | `DependencyCruiserService.map(…)` | `integration/src/executors/dependency-cruiser/dependency-cruiser.service.ts:43` |
| `KnipService.buildCommand` | 1 | `KnipService.flatMap(…)` | `integration/src/executors/knip/knip.service.ts:38` |
| `MarkdownLintService.buildCommand` | 1 | `MarkdownLintService.map(…)` | `integration/src/executors/markdown-lint/markdown-lint.service.ts:31` |
| `SpellCheckService.buildCommand` | 1 | `SpellCheckService.map(…)` | `integration/src/executors/spell-check/spell-check.service.ts:36` |

</details>
<!-- callidescope:end -->
