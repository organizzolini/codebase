<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codometer/codometer-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 40 |
| Files | 27 |
| Calls traced | 49 |
| Call stacks | 7 |
| Deepest stack | 16 |
| Stacks through recursion | 0 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 16 |
| `maximumCallableBreadth` | 4 |

### Call stacks (depth)

**1. `compareExecutor`** — depth ≥ 16 · exported

```text
🚀 compareExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/codometer/codometer-nx/src/executors/compare/executor.ts:15]
   ↳ Reports what a branch changed, as `codometer compare` does, of the whole repository or of one project.
  └─> CompareTaskService.runExecutor(args: CompareTaskArguments): Promise<{ success: boolean; }> [projects/ic-suite/codometer/codometer-nx/src/modules/compare-task/compare-task.service.ts:28]
     ↳ Emits the change report, or prints why it cannot and fails the task.
    └─> ChangesService.report(args: ReportChangesArguments): Promise<BranchReport> [projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:192]
       ↳ Lists what the branch changed since it left `base`, and measures every touched project on both sides.
      └─> ClassificationService.classify(args: ClassifyArguments): Classification [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:245]
         ↳ Compares the items of the two sides. Both searches must have been given the same changed paths.
        └─> DecisionsService.decide(args: DecideArguments): Decision[] [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:296]
           ↳ Rules 4, 5 and 7: what happened to each pair, leaving out unchanged ones and changes their type does not list.
          └─> DecisionsService.decidePair(…): Decision | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:99]
             ↳ A pair's change, the files it owns, and how many lines differ.
            └─> DecisionsService.changeOf(…): CodometerChangeKind | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:61]
               ↳ Rule 5: what happened to a pair, `undefined` when nothing did.
              └─> DecisionsService.isPairEdited(…): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:206]
                 ↳ Whether an item on both sides was edited: its own code, or the files it owns.
                └─> DecisionsService.isOwnedCodeEdited(…): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:174]
                   ↳ Whether any file an item owns was created, deleted or edited.
                  └─> ContentsService.isSame(…): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:78]
                     ↳ Whether two files hold the same code.
                    └─> ContentsService.readCode(…): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:98]
                       ↳ A file's code, blank lines and line ends dropped. A link or binary file is whole; a submodule is `undefined`.
                      └─> SyntaxService.importsOf(filePath: string, source: string): SyntaxMatch[] [projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:108]
                         ↳ Where a script's import declarations are. No other language has any, nor does a script that does not parse.
                        └─> SyntaxService.query(…): SyntaxMatch[] [projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:153]
                           ↳ Every node a selector hits, in source order, optionally within a match.
                          └─> SyntaxService.traverse(…)(node: Node, _parent: Node, ancestry: Node[]): void [projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:167]
                            └─> SyntaxService.isSyntaxNode(value: unknown): value is SyntaxNode [projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:68]
                               ↳ Whether a value `esquery` hands back is a node of these trees.
                              └─> SyntaxService.isEsqueryNode(value: unknown): value is Parameters<typeof esquery.traverse>[0] [projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:54]
                                 ↳ Whether `esquery`, typed for plain ESTree, can walk a value.
```

**2. `measureBatchExecutor`** — depth ≥ 16 · exported

```text
🚀 measureBatchExecutor(…): Promise<Record<string, MeasureBatchTaskResult>> [projects/ic-suite/codometer/codometer-nx/src/executors/measure/batch-executor.ts:15]
   ↳ Measures every Nx-batched task in one in-process context. Each task still passes, fails and is cached alone.
  └─> MeasureTaskService.measureTask(…): Promise<MeasureBatchTaskResult> [projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:89]
     ↳ Measures one task in this process, from its project's directory. A refused or faulted run fails it.
    └─> RunService.measureDirectory(options: MeasureCommandOptions, directory: string): Promise<MeasuredDirectory> [projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:368]
       ↳ Measures one directory from plan to delivered outputs. A refusal is `start.rejection`; a fault mid-run is `failure`.
      └─> MeasureService.measure(args: MeasureArguments): MeasurementResult [projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:292]
         ↳ Measures every declared input in declaration order.
        └─> MeasureService.measureInput(args: MeasureInputArguments): InputMeasurement [projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:239]
           ↳ Measures one declared input with only the analyses it asked for. An analysis nobody requested is never run.
          └─> MeasureService.analyzeFiles(args: AnalyzeFilesArguments): CodeStatisticsResult [projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:60]
             ↳ Runs every analyzer over one file set and shapes the result.
            └─> LanguagesService.analyze(args: AnalyzeLanguagesArguments): LanguageResults [projects/ic-suite/codometer/codometer-core/src/modules/languages/languages.service.ts:85]
               ↳ Analyze every language present in the discovered files.
              └─> LanguageCommentsService.measure(args: MeasureLanguageCommentsArguments): Record<string, CommentMeasurement[]> [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:191]
                 ↳ Measures every counter that names no `kind`, keyed by label. A counter naming no language measures all of them.
                └─> LanguageCommentsService.flatMap(…)(…): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:209]
                  └─> LanguageCommentsService.measureOneLanguage(…): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:84]
                     ↳ Measures one counter's budget against one language's discovered files.
                    └─> LanguageCommentsService.measurePython(…): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:146]
                       ↳ Measures Python's comments, already found by its analyzer.
                      └─> LanguageCommentsService.flatMap(…)(…): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:159]
                        └─> CommentsService.measure(args: MeasureCommentsArguments): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:128]
                           ↳ Measures every block in a file, breached or not, so lengths show before they become problems. One result per maximum.
                          └─> CommentsService.flatMap(…)(this: undefined, block: CommentBlock): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:129]
                            └─> CommentsService.readProse(tokens: readonly CommentToken[]): string [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:77]
                               ↳ The prose of a run of comment lines, markers already stripped.
                              └─> CommentsService.map(…)(token: CommentToken): string [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:79]
```

**3. `measureExecutor`** — depth ≥ 16 · exported

```text
🚀 measureExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.ts:15]
   ↳ Measures one project in this process and fails the task when the run fails. Runs when batching is off.
  └─> MeasureTaskService.measureTask(…): Promise<MeasureBatchTaskResult> [projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:89]
     ↳ Measures one task in this process, from its project's directory. A refused or faulted run fails it.
    └─> RunService.measureDirectory(options: MeasureCommandOptions, directory: string): Promise<MeasuredDirectory> [projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:368]
       ↳ Measures one directory from plan to delivered outputs. A refusal is `start.rejection`; a fault mid-run is `failure`.
      └─> MeasureService.measure(args: MeasureArguments): MeasurementResult [projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:292]
         ↳ Measures every declared input in declaration order.
        └─> MeasureService.measureInput(args: MeasureInputArguments): InputMeasurement [projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:239]
           ↳ Measures one declared input with only the analyses it asked for. An analysis nobody requested is never run.
          └─> MeasureService.analyzeFiles(args: AnalyzeFilesArguments): CodeStatisticsResult [projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:60]
             ↳ Runs every analyzer over one file set and shapes the result.
            └─> LanguagesService.analyze(args: AnalyzeLanguagesArguments): LanguageResults [projects/ic-suite/codometer/codometer-core/src/modules/languages/languages.service.ts:85]
               ↳ Analyze every language present in the discovered files.
              └─> LanguageCommentsService.measure(args: MeasureLanguageCommentsArguments): Record<string, CommentMeasurement[]> [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:191]
                 ↳ Measures every counter that names no `kind`, keyed by label. A counter naming no language measures all of them.
                └─> LanguageCommentsService.flatMap(…)(…): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:209]
                  └─> LanguageCommentsService.measureOneLanguage(…): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:84]
                     ↳ Measures one counter's budget against one language's discovered files.
                    └─> LanguageCommentsService.measurePython(…): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:146]
                       ↳ Measures Python's comments, already found by its analyzer.
                      └─> LanguageCommentsService.flatMap(…)(…): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:159]
                        └─> CommentsService.measure(args: MeasureCommentsArguments): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:128]
                           ↳ Measures every block in a file, breached or not, so lengths show before they become problems. One result per maximum.
                          └─> CommentsService.flatMap(…)(this: undefined, block: CommentBlock): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:129]
                            └─> CommentsService.readProse(tokens: readonly CommentToken[]): string [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:77]
                               ↳ The prose of a run of comment lines, markers already stripped.
                              └─> CommentsService.map(…)(token: CommentToken): string [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:79]
```

<details>
<summary>4 more call stacks</summary>

**4. `anonymous`** — depth ≥ 6 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/codometer/codometer-nx/src/index.ts:35]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Map<string, InferredTargets> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:198]
     ↳ Infers the measure targets onto each project holding a configuration at the configured path, and the compare targets…
    └─> OptionsService.resolvePluginOptions(options: unknown): CodometerPluginOptions [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:98]
       ↳ Resolves the options from an untrusted value, throwing for a missing `projectConfigurationPath` or a removed option.
      └─> OptionsService.readInputs(options: Record<string, unknown>): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:49]
         ↳ Reads inputs from an untrusted record.
        └─> OptionsService.flatMap(…)(this: undefined, entry: unknown): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:56]
          └─> OptionsService.isInputObject(value: unknown): value is Exclude<PluginInput, string> [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:36]
             ↳ Narrows an untrusted value to an Nx input object, such as `{ env }`.
```

**5. `PluginService.inferTargets`** — depth ≥ 5 · exported

```text
🚀 PluginService.inferTargets(args: InferTargetsArguments): Map<string, InferredTargets> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:198]
   ↳ Infers the measure targets onto each project holding a configuration at the configured path, and the compare targets…
  └─> OptionsService.resolvePluginOptions(options: unknown): CodometerPluginOptions [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:98]
     ↳ Resolves the options from an untrusted value, throwing for a missing `projectConfigurationPath` or a removed option.
    └─> OptionsService.readInputs(options: Record<string, unknown>): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:49]
       ↳ Reads inputs from an untrusted record.
      └─> OptionsService.flatMap(…)(this: undefined, entry: unknown): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:56]
        └─> OptionsService.isInputObject(value: unknown): value is Exclude<PluginInput, string> [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:36]
           ↳ Narrows an untrusted value to an Nx input object, such as `{ env }`.
```

**6. `OptionsService.resolvePluginOptions`** — depth ≥ 4 · exported

```text
🚀 OptionsService.resolvePluginOptions(options: unknown): CodometerPluginOptions [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:98]
   ↳ Resolves the options from an untrusted value, throwing for a missing `projectConfigurationPath` or a removed option.
  └─> OptionsService.readInputs(options: Record<string, unknown>): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:49]
     ↳ Reads inputs from an untrusted record.
    └─> OptionsService.flatMap(…)(this: undefined, entry: unknown): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:56]
      └─> OptionsService.isInputObject(value: unknown): value is Exclude<PluginInput, string> [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:36]
         ↳ Narrows an untrusted value to an Nx input object, such as `{ env }`.
```

**7. `resolvePluginService`** — depth 2 · exported

```text
🚀 resolvePluginService(): Promise<PluginService> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin-context.utilities.ts:26]
   ↳ Resolves the service backing target inference.
  └─> resolvePluginContext(): Promise<INestApplicationContext> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin-context.utilities.ts:38]
     ↳ Returns this process's Nest context, cached on `globalThis`.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `OptionsService.resolvePluginOptions` | 4 | `OptionsService.refuseRemovedOptions`, `OptionsService.readString`, `ConfigurationPathRequiredError.constructor`, `OptionsService.readInputs` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:98` |
| `PluginService.inferTargets` | 4 | `OptionsService.resolvePluginOptions`, `PluginService.inferProjectTargets`, `PluginService.findProjects`, `PluginService.addWorkspaceTarget` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:198` |
| `measureBatchExecutor` | 4 | `openRunContext`, `MeasureTaskService.groupTasks`, `MeasureTaskService.measureTask`, `printFailures` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/batch-executor.ts:15` |

<details>
<summary>18 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CompareTaskService.runExecutor` | 3 | `ComparisonService.readArguments`, `ChangesService.report`, `RunService.emitChanges` | `projects/ic-suite/codometer/codometer-nx/src/modules/compare-task/compare-task.service.ts:28` |
| `PluginService.buildProjectTargets` | 3 | `PluginService.buildMeasureBuildTarget`, `PluginService.buildMeasureTarget`, `PluginService.buildCompareTarget` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:139` |
| `anonymous` | 3 | `resolvePluginService`, `PluginService.inferTargets`, `flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/index.ts:35` |
| `measureExecutor` | 3 | `openRunContext`, `MeasureTaskService.measureTask`, `MeasureTaskService.resolveTask` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.ts:15` |
| `MeasureTaskService.groupTasks` | 2 | `MeasureTaskService.refuseRemovedCommand`, `MeasureTaskService.describeOptions` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:56` |
| `OptionsService.readInputs` | 2 | `OptionsService.isUnknownArray`, `OptionsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:49` |
| `OptionsService.refuseRemovedOptions` | 2 | `CommandOptionRemovedError.constructor`, `OptionRenamedError.constructor` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:80` |
| `PluginService.addWorkspaceTarget` | 2 | `WorkspaceProjectService.find`, `PluginService.buildCompareTarget` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:48` |
| `PluginService.findProjects` | 2 | `PluginService.filter(…)`, `PluginService.map(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:159` |
| `PluginService.inferProjectTargets` | 2 | `PluginService.map(…)`, `PluginService.filter(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:171` |
| `compareExecutor` | 2 | `openRunContext`, `CompareTaskService.runExecutor` | `projects/ic-suite/codometer/codometer-nx/src/executors/compare/executor.ts:15` |
| `MeasureTaskService.refuseRemovedCommand` | 1 | `CommandOptionRemovedError.constructor` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:44` |
| `MeasureTaskService.measureTask` | 1 | `RunService.measureDirectory` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:89` |
| `MeasureTaskService.resolveTask` | 1 | `MeasureTaskService.refuseRemovedCommand` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:118` |
| `OptionsService.flatMap(…)` | 1 | `OptionsService.isInputObject` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:56` |
| `PluginService.filter(…)` | 1 | `WorkspaceProjectService.isProject` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:165` |
| `PluginService.map(…)` | 1 | `PluginService.buildProjectTargets` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:185` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin-context.utilities.ts:26` |

</details>
<!-- callidescope:end -->
