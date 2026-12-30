<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/coinagerie/coinagerie-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 66 |
| Files | 36 |
| Calls traced | 80 |
| Call stacks | 4 |
| Deepest stack | 13 |
| Stacks through recursion | 0 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 13 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `compareExecutor`** — depth ≥ 13 · exported

```text
🚀 compareExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/coinagerie/coinagerie-nx/src/executors/compare/executor.ts:12]
   ↳ Reports how the vocabulary changed since a base ref, of one project or of every affected one.
  └─> CompareTaskService.runExecutor(args: CompareTaskArguments): Promise<void> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/compare-task.service.ts:103]
     ↳ Publishes what one run compares, or that there is nothing to.
    └─> CompareTaskService.compareAndDeliver(…): Promise<void> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/compare-task.service.ts:33]
       ↳ Compares the selection and delivers its report.
      └─> BranchComparisonService.compareReferences(args: CompareReferencesArguments): Promise<CoinagerieComparison> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:187]
         ↳ The words the head has that the base lacks, moved, or redefined.
        └─> BranchComparisonService.measureSides(…): Promise<Record<Side, CoinagerieMeasurement>> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:124]
           ↳ The words of each side, over the folders named or every project.
          └─> BranchComparisonService.askSides(…): Promise<ExchangeResults<SideOutcome>> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:61]
             ↳ Runs the side script for both sides at once, each on its own workspace.
            └─> SidesService.exchange(…): Promise<ExchangeResults<Output>> [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:275]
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

**2. `measureBatchExecutor`** — depth ≥ 13 · exported

```text
🚀 measureBatchExecutor(…): Promise<Record<string, MeasureBatchTaskResult>> [projects/ic-suite/coinagerie/coinagerie-nx/src/executors/measure/batch-executor.ts:14]
   ↳ Judges every Nx-batched task in one in-process run. Each task still passes or fails alone.
  └─> RunService.measureDirectories(args: MeasureDirectoriesArguments): Promise<DirectoryVerdict[]> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:290]
     ↳ Judges or rewrites each named project in turn, one verdict apiece.
    └─> RunService.checkOrWrite(…): GlossaryDifference[] | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:93]
       ↳ Checks or writes the destinations, keeping what a check found out of step or a write changed; none without a…
      └─> DeliveryService.check(args: DeliverArguments): GlossaryDifference[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:95]
         ↳ How each destination differs from the vocabulary, writing nothing.
        └─> DeliveryService.readAll(destinations: DeliveryDestination[]): ReadDestination[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:76]
           ↳ Reads and parses every destination, throwing before anything is written.
          └─> DeliveryService.map(…)(…): { content: string | undefined; destination: DeliveryDestination; glossary: Glossary; } [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:77]
            └─> MarkdownService.read(content: string | undefined, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:226]
               ↳ Reads a destination's glossary; a missing file holds none.
              └─> MarkdownService.parse(content: string, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:201]
                 ↳ The glossary in a file's block, or `undefined` without anchors.
                └─> MarkdownService.forEach(…)(text: string, index: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:217]
                  └─> MarkdownService.readLine(state: BlockParserState, text: string, line: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:166]
                     ↳ Reads one line of the block, or refuses it.
                    └─> MarkdownService.readBullet(…): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:103]
                       ↳ Reads one bullet, starting a new word.
                      └─> MarkdownService.fail(state: Pick<BlockParserState, "filePath">, line: number, reason: string): never [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:46]
                         ↳ Fails a parse, naming the file and the one-indexed line.
                        └─> MalformedGlossaryError.constructor(location: MalformedGlossaryLocation): MalformedGlossaryError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:400]
```

**3. `measureExecutor`** — depth ≥ 13 · exported

```text
🚀 measureExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/coinagerie/coinagerie-nx/src/executors/measure/executor.ts:14]
   ↳ Judges one project's glossaries against its code's words, in this process.
  └─> RunService.measureDirectories(args: MeasureDirectoriesArguments): Promise<DirectoryVerdict[]> [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:290]
     ↳ Judges or rewrites each named project in turn, one verdict apiece.
    └─> RunService.checkOrWrite(…): GlossaryDifference[] | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:93]
       ↳ Checks or writes the destinations, keeping what a check found out of step or a write changed; none without a…
      └─> DeliveryService.check(args: DeliverArguments): GlossaryDifference[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:95]
         ↳ How each destination differs from the vocabulary, writing nothing.
        └─> DeliveryService.readAll(destinations: DeliveryDestination[]): ReadDestination[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:76]
           ↳ Reads and parses every destination, throwing before anything is written.
          └─> DeliveryService.map(…)(…): { content: string | undefined; destination: DeliveryDestination; glossary: Glossary; } [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:77]
            └─> MarkdownService.read(content: string | undefined, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:226]
               ↳ Reads a destination's glossary; a missing file holds none.
              └─> MarkdownService.parse(content: string, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:201]
                 ↳ The glossary in a file's block, or `undefined` without anchors.
                └─> MarkdownService.forEach(…)(text: string, index: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:217]
                  └─> MarkdownService.readLine(state: BlockParserState, text: string, line: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:166]
                     ↳ Reads one line of the block, or refuses it.
                    └─> MarkdownService.readBullet(…): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:103]
                       ↳ Reads one bullet, starting a new word.
                      └─> MarkdownService.fail(state: Pick<BlockParserState, "filePath">, line: number, reason: string): never [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:46]
                         ↳ Fails a parse, naming the file and the one-indexed line.
                        └─> MalformedGlossaryError.constructor(location: MalformedGlossaryLocation): MalformedGlossaryError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:400]
```

<details>
<summary>1 more call stacks</summary>

**4. `anonymous`** — depth ≥ 8 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/coinagerie/coinagerie-nx/src/index.ts:22]
  └─> PluginService.inferTargets(…): Promise<Map<string, InferredTargets>> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin.service.ts:43]
     ↳ Infers both targets onto each project holding a configuration at the configured path, and the workspace's compare onto…
    └─> TargetsService.buildTargets(args: BuildTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:150]
       ↳ Each project's targets, and the workspace's compare.
      └─> TargetsService.map(…)(…): Promise<{ glossaries: string[]; outputs: string[]; projectRoot: string; }> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:156]
        └─> TargetsService.readOutputs(…): Promise<string[]> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:99]
           ↳ The glossaries a project's configuration names, as Nx outputs; none if unreadable.
          └─> ConfigurationService.listOutputPaths(args: LoadConfigurationArguments): Promise<string[]> [projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:301]
             ↳ The absolute path of each destination the named file configures, the excluded words left unread.
            └─> ConfigurationService.locate(args: LoadConfigurationArguments): string [projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:90]
               ↳ The absolute path of the named file, which must exist; nothing is searched for.
              └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:359]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `measureBatchExecutor` | 7 | `openRunContext`, `MeasureTaskService.groupTasks`, `catch(…)`, `RunService.measureDirectories`, `map(…)`, `MeasureTaskService.settle`, `printFailures` | `projects/ic-suite/coinagerie/coinagerie-nx/src/executors/measure/batch-executor.ts:14` |
| `measureExecutor` | 7 | `openRunContext`, `MeasureTaskService.resolveTask`, `catch(…)`, `RunService.measureDirectories`, `MeasureTaskService.settle`, `map(…)`, `every(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/executors/measure/executor.ts:14` |
| `TargetsService.buildTargets` | 5 | `TargetsService.map(…)`, `IgnoredFilesService.list`, `TargetsService.flatMap(…)`, `TargetsService.map(…)`, `TargetsService.buildCompareTargets` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:150` |

<details>
<summary>30 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PluginService.inferTargets` | 5 | `OptionsService.resolvePluginOptions`, `PluginService.map(…)`, `TargetsService.buildTargets`, `PluginService.filter(…)`, `WorkspaceProjectService.find` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin.service.ts:43` |
| `AffectedProjectsService.list` | 4 | `SnapshotsService.listDeletions`, `NxService.listAffected`, `AffectedProjectsService.map(…)`, `AffectedProjectsService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/modules/affected-projects/affected-projects.service.ts:40` |
| `CompareTaskService.runExecutor` | 4 | `ComparisonDeliveryService.readDestination`, `CompareTaskService.selectComparison`, `CompareTaskService.deliverNothing`, `CompareTaskService.compareAndDeliver` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/compare-task.service.ts:103` |
| `OptionsService.resolvePluginOptions` | 4 | `OptionsService.refuseRemoved`, `OptionsService.readString`, `ConfigurationPathRequiredError.constructor`, `OptionsService.readInputs` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:93` |
| `CompareTaskService.compareAndDeliver` | 3 | `BranchComparisonService.compareReferences`, `ComparisonDeliveryService.deliver`, `ComparisonReportService.render` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/compare-task.service.ts:33` |
| `IgnoredFilesService.listIgnoredByGit` | 3 | `ExecutionService.execute`, `ExecutionService.readEnvironmentWithout`, `IgnoredFilesService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/ignored-files/ignored-files.service.ts:56` |
| `anonymous` | 3 | `resolvePluginService`, `PluginService.inferTargets`, `flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/index.ts:22` |
| `OptionsService.readInputs` | 2 | `OptionsService.isUnknownArray`, `OptionsService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:45` |
| `OptionsService.refuseRemoved` | 2 | `CommandOptionRemovedError.constructor`, `OptionRenamedError.constructor` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:76` |
| `IgnoredFilesService.list` | 2 | `IgnoredFilesService.listIgnoredByGit`, `IgnoredFilesService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/ignored-files/ignored-files.service.ts:91` |
| `TargetsService.buildProjectTargets` | 2 | `TargetsService.buildCompareTargets`, `TargetsService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:57` |
| `TargetsService.readOutputs` | 2 | `ConfigurationService.listOutputPaths`, `TargetsService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:99` |
| `TargetsService.map(…)` | 2 | `TargetsService.readOutputs`, `TargetsService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:156` |
| `TargetsService.map(…)` | 2 | `TargetsService.buildProjectTargets`, `TargetsService.some(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:171` |
| `compareExecutor` | 2 | `openRunContext`, `CompareTaskService.runExecutor` | `projects/ic-suite/coinagerie/coinagerie-nx/src/executors/compare/executor.ts:12` |
| `AffectedProjectsService.flatMap(…)` | 1 | `AffectedProjectsService.toFormerDirectory` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/modules/affected-projects/affected-projects.service.ts:57` |
| `CompareTaskService.deliverNothing` | 1 | `ComparisonDeliveryService.deliverNothing` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/compare-task.service.ts:52` |
| `CompareTaskService.selectComparison` | 1 | `AffectedProjectsService.list` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/compare-task.service.ts:62` |
| `MeasureTaskService.refuseRemovedCommand` | 1 | `CommandOptionRemovedError.constructor` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/measure-task/measure-task.service.ts:32` |
| `MeasureTaskService.groupTasks` | 1 | `MeasureTaskService.refuseRemovedCommand` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/measure-task/measure-task.service.ts:44` |
| `MeasureTaskService.resolveTask` | 1 | `MeasureTaskService.refuseRemovedCommand` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/measure-task/measure-task.service.ts:84` |
| `MeasureTaskService.settle` | 1 | `MeasureTaskService.find(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/measure-task/measure-task.service.ts:108` |
| `OptionsService.flatMap(…)` | 1 | `OptionsService.isInputObject` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:52` |
| `IgnoredFilesService.isIgnoredByNx` | 1 | `IgnoredFilesService.some(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/ignored-files/ignored-files.service.ts:34` |
| `IgnoredFilesService.filter(…)` | 1 | `IgnoredFilesService.isIgnoredByNx` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/ignored-files/ignored-files.service.ts:98` |
| `TargetsService.flatMap(…)` | 1 | `TargetsService.toOutput` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:112` |
| `TargetsService.toOutput` | 1 | `TargetsService.within` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:125` |
| `TargetsService.map(…)` | 1 | `TargetsService.locateOutput` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:158` |
| `PluginService.filter(…)` | 1 | `WorkspaceProjectService.isProject` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin.service.ts:57` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin-context.utilities.ts:26` |

</details>
<!-- callidescope:end -->
