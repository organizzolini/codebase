<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codometer/codometer-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 28 |
| Files | 23 |
| Calls traced | 30 |
| Call stacks | 3 |
| Deepest stack | 16 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 16 |
| `maximumCallableBreadth` | 4 |

### Call stacks (depth)

**1. `measureBatchExecutor`** — depth ≥ 16 · orphan-root

```text
🚀 measureBatchExecutor(…): Promise<Record<string, MeasureBatchTaskResult>> [projects/ic-suite/codometer/codometer-nx/src/executors/measure/batch-executor.ts:15]
   ↳ Measures every Nx-batched task in one in-process context. Each task still passes, fails and is cached alone.
  └─> MeasureTaskService.measureTask(…): Promise<MeasureBatchTaskResult> [projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:89]
     ↳ Measures one task in this process, from its project's directory. A refused or faulted run fails it.
    └─> RunService.measureDirectory(options: MeasureCommandOptions, directory: string): Promise<MeasuredDirectory> [projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:367]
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

**2. `measureExecutor`** — depth ≥ 16 · orphan-root

```text
🚀 measureExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.ts:15]
   ↳ Measures one project in this process and fails the task when the run fails. Runs when batching is off.
  └─> MeasureTaskService.measureTask(…): Promise<MeasureBatchTaskResult> [projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:89]
     ↳ Measures one task in this process, from its project's directory. A refused or faulted run fails it.
    └─> RunService.measureDirectory(options: MeasureCommandOptions, directory: string): Promise<MeasuredDirectory> [projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:367]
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

**3. `anonymous`** — depth ≥ 6 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/codometer/codometer-nx/src/index.ts:34]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Map<string, InferredTargets> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:131]
     ↳ Infers a limit and a weigh target onto each project holding a configuration at the configured path, reading options…
    └─> OptionsService.resolvePluginOptions(options: unknown): CodometerPluginOptions [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:81]
       ↳ Resolves the effective plugin options from an untrusted value, throwing when the registration names no…
      └─> OptionsService.readInputs(options: Record<string, unknown>): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:44]
         ↳ Reads inputs from an untrusted record.
        └─> OptionsService.flatMap(…)(this: undefined, entry: unknown): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:51]
          └─> OptionsService.isInputObject(value: unknown): value is Exclude<PluginInput, string> [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:31]
             ↳ Narrows an untrusted value to an Nx input object, such as `{ env }`.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `OptionsService.resolvePluginOptions` | 4 | `CommandOptionRemovedError.constructor`, `OptionsService.readString`, `ConfigurationPathRequiredError.constructor`, `OptionsService.readInputs` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:81` |
| `PluginService.inferTargets` | 4 | `OptionsService.resolvePluginOptions`, `PluginService.isProject`, `PluginService.buildLimitTarget`, `PluginService.buildWeighTarget` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:131` |
| `measureBatchExecutor` | 4 | `openRunContext`, `MeasureTaskService.groupTasks`, `MeasureTaskService.measureTask`, `printFailures` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/batch-executor.ts:15` |

<details>
<summary>10 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `anonymous` | 3 | `resolvePluginService`, `PluginService.inferTargets`, `flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/index.ts:34` |
| `measureExecutor` | 3 | `openRunContext`, `MeasureTaskService.measureTask`, `MeasureTaskService.resolveTask` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.ts:15` |
| `MeasureTaskService.groupTasks` | 2 | `MeasureTaskService.refuseRemovedCommand`, `MeasureTaskService.describeOptions` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:56` |
| `OptionsService.readInputs` | 2 | `OptionsService.isUnknownArray`, `OptionsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:44` |
| `MeasureTaskService.refuseRemovedCommand` | 1 | `CommandOptionRemovedError.constructor` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:44` |
| `MeasureTaskService.measureTask` | 1 | `RunService.measureDirectory` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:89` |
| `MeasureTaskService.resolveTask` | 1 | `MeasureTaskService.refuseRemovedCommand` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:118` |
| `OptionsService.flatMap(…)` | 1 | `OptionsService.isInputObject` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:51` |
| `PluginService.isProject` | 1 | `PluginService.isNamedPackage` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:113` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin-context.utilities.ts:26` |

</details>
<!-- callidescope:end -->
