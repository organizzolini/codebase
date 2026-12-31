<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/coinagerie/coinagerie-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 59 |
| Files | 32 |
| Calls traced | 78 |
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
  └─> CompareTaskService.runExecutor(args: CompareTaskArguments): Promise<void> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/compare-task.service.ts:95]
     ↳ Publishes what one run compares, or that there is nothing to.
    └─> CompareTaskService.compareAndDeliver(…): Promise<void> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/compare-task.service.ts:32]
       ↳ Compares the selection and delivers its report.
      └─> ComparisonReportService.render(…): string | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:157]
         ↳ A comparison as markdown, never longer than asked: empty when nothing changed, and `undefined` when a limit leaves no…
        └─> ComparisonReportService.listRows({ created, deleted, moved, redefined, }: CoinagerieComparison): ComparisonRow[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:127]
           ↳ Every row a report can show, the ones that matter most first.
          └─> MovedRowsService.list(moved: readonly MovedWord[]): ComparisonRow[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:117]
             ↳ The rows of the moved words, first those nothing defines where they went.
            └─> MovedRowsService.listChanged(moved: readonly MovedWord[], isOpen: boolean): ComparisonRow[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:65]
               ↳ The words whose definition moved with them.
              └─> MovedRowsService.toMovedRow(entry: MovedWord, isOpen: boolean): ComparisonRow [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:101]
                 ↳ A word whose definition changed with it.
                └─> MovedRowsService.describeSide(label: string, listings: readonly WordListing[]): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:39]
                   ↳ One side's definitions, naming projects where they differ.
                  └─> MovedRowsService.map(…)({ definition, projects }: WordListing): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:44]
                    └─> formatProjects(projects: readonly string[]): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:48]
                       ↳ The projects by name, a long list cut short.
                      └─> escapeText(text: string): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:22]
                         ↳ Text with every character of markup written as itself.
                        └─> replaceAll(…)(character: string): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:25]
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

**4. `anonymous`** — depth ≥ 9 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/coinagerie/coinagerie-nx/src/index.ts:22]
  └─> PluginService.inferTargets(…): Promise<Map<string, InferredTargets>> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin.service.ts:43]
     ↳ Infers both targets onto each project holding a configuration at the configured path, and the workspace's compare onto…
    └─> TargetsService.buildTargets(args: BuildTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:165]
       ↳ Each project's targets, and the workspace's compare.
      └─> TargetsService.map(…)(…): Promise<{ projectRoot: string; glossaries: (TaskOutput | undefined)[]; sources: (TaskOutput | undefined)[]; }> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:171]
        └─> TargetsService.readFiles(…): Promise<Record<"glossaries" | "sources", (TaskOutput | undefined)[]>> [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:126]
           ↳ The glossaries a configuration names, and it with its imports: undefined where outside the workspace or unreadable.
          └─> TargetsService.toOutputs(files: readonly string[]): (TaskOutput | undefined)[] [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:130]
            └─> TargetsService.map(…)(file: string): TaskOutput | undefined [projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:131]
              └─> TaskOutputsService.toOutput(…): TaskOutput | undefined [projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:118]
                 ↳ A file as an output of its project, else of the workspace; undefined outside both, where Nx restores nothing.
                └─> TaskOutputsService.from(root: string): string [projects/common/processes/src/modules/nx/modules/task-outputs/task-outputs.service.ts:123]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `measureBatchExecutor` | 7 | `openRunContext`, `MeasureTaskService.groupTasks`, `catch(…)`, `RunService.measureDirectories`, `map(…)`, `MeasureTaskService.settle`, `printFailures` | `projects/ic-suite/coinagerie/coinagerie-nx/src/executors/measure/batch-executor.ts:14` |
| `measureExecutor` | 7 | `openRunContext`, `MeasureTaskService.resolveTask`, `catch(…)`, `RunService.measureDirectories`, `MeasureTaskService.settle`, `map(…)`, `every(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/executors/measure/executor.ts:14` |
| `AffectedProjectsService.list` | 5 | `FileChangesService.list`, `NxService.listAffected`, `AffectedProjectsService.filter(…)`, `AffectedProjectsService.map(…)`, `AffectedProjectsService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/modules/affected-projects/affected-projects.service.ts:41` |

<details>
<summary>27 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `TargetsService.buildTargets` | 5 | `TargetsService.map(…)`, `TargetsService.listIgnored`, `TargetsService.flatMap(…)`, `TargetsService.map(…)`, `TargetsService.buildCompareTargets` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:165` |
| `TargetsService.map(…)` | 5 | `TargetsService.buildProjectTargets`, `TargetsService.keepOutside`, `TargetsService.flatMap(…)`, `TaskOutputsService.canRestore`, `TargetsService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:184` |
| `PluginService.inferTargets` | 5 | `OptionsService.resolvePluginOptions`, `TargetsService.buildTargets`, `PluginService.filter(…)`, `WorkspaceProjectService.findProjects`, `WorkspaceProjectService.find` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin.service.ts:43` |
| `CompareTaskService.runExecutor` | 4 | `ComparisonDeliveryService.readDestination`, `CompareTaskService.selectComparison`, `ComparisonDeliveryService.deliverNothing`, `CompareTaskService.compareAndDeliver` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/compare-task.service.ts:95` |
| `OptionsService.resolvePluginOptions` | 4 | `OptionsService.refuseRemoved`, `OptionsService.readString`, `ConfigurationPathRequiredError.constructor`, `OptionsService.readInputs` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:93` |
| `CompareTaskService.compareAndDeliver` | 3 | `BranchComparisonService.compareReferences`, `ComparisonDeliveryService.deliver`, `ComparisonReportService.render` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/compare-task.service.ts:32` |
| `TargetsService.readFiles` | 3 | `ConfigurationService.listOutputPaths`, `TargetsService.toOutputs`, `ConfigurationSourcesService.list` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:126` |
| `anonymous` | 3 | `resolvePluginService`, `PluginService.inferTargets`, `flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/index.ts:22` |
| `OptionsService.readInputs` | 2 | `OptionsService.isUnknownArray`, `OptionsService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:45` |
| `OptionsService.refuseRemoved` | 2 | `CommandOptionRemovedError.constructor`, `OptionRenamedError.constructor` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:76` |
| `TargetsService.buildProjectTargets` | 2 | `TargetsService.buildCompareTargets`, `TargetsService.keepOutside` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:66` |
| `compareExecutor` | 2 | `openRunContext`, `CompareTaskService.runExecutor` | `projects/ic-suite/coinagerie/coinagerie-nx/src/executors/compare/executor.ts:12` |
| `AffectedProjectsService.flatMap(…)` | 1 | `AffectedProjectsService.toFormerDirectory` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/modules/affected-projects/affected-projects.service.ts:64` |
| `CompareTaskService.selectComparison` | 1 | `AffectedProjectsService.list` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/compare-task/compare-task.service.ts:53` |
| `MeasureTaskService.refuseRemovedCommand` | 1 | `CommandOptionRemovedError.constructor` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/measure-task/measure-task.service.ts:32` |
| `MeasureTaskService.groupTasks` | 1 | `MeasureTaskService.refuseRemovedCommand` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/measure-task/measure-task.service.ts:44` |
| `MeasureTaskService.resolveTask` | 1 | `MeasureTaskService.refuseRemovedCommand` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/measure-task/measure-task.service.ts:84` |
| `MeasureTaskService.settle` | 1 | `MeasureTaskService.find(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/measure-task/measure-task.service.ts:108` |
| `OptionsService.flatMap(…)` | 1 | `OptionsService.isInputObject` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/options/options.service.ts:52` |
| `TargetsService.keepOutside` | 1 | `TargetsService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:102` |
| `TargetsService.listIgnored` | 1 | `TaskOutputsService.listIgnored` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:107` |
| `TargetsService.toOutputs` | 1 | `TargetsService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:130` |
| `TargetsService.map(…)` | 1 | `TaskOutputsService.toOutput` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:131` |
| `TargetsService.map(…)` | 1 | `TargetsService.readFiles` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:171` |
| `TargetsService.flatMap(…)` | 1 | `TargetsService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/modules/targets/targets.service.ts:177` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin-context.utilities.ts:31` |
| `resolvePluginContext` | 1 | `openRunContext` | `projects/ic-suite/coinagerie/coinagerie-nx/src/modules/plugin/plugin-context.utilities.ts:43` |

</details>
<!-- callidescope:end -->
