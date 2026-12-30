<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codometer/codometer-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 121 |
| Files | 48 |
| Calls traced | 150 |
| Call stacks | 7 |
| Deepest stack | 16 |
| Stacks through recursion | 0 |
| Unfollowable calls | 4 |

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
    └─> ChangesService.report(args: ReportChangesArguments): Promise<BranchReport> [projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:247]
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
  └─> MeasureTaskService.measureTask(…): Promise<MeasureBatchTaskResult> [projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:121]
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
  └─> MeasureTaskService.measureTask(…): Promise<MeasureBatchTaskResult> [projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:121]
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

**4. `anonymous`** — depth ≥ 16 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/codometer/codometer-nx/src/index.ts:36]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:81]
     ↳ Infers the measure targets onto each project holding a configuration at the configured path, and the compare targets…
    └─> PluginService.buildTargets(…): Promise<Map<string, InferredTargets>> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:38]
       ↳ Builds every target, comparing only the projects a change report can be made of, and the whole repository on the one…
      └─> TargetsService.buildTargets(args: BuildTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:190]
         ↳ The targets of each project that holds its own configuration.
        └─> MeasurementFilesService.list(args: ListMeasurementFilesArguments): Promise<MeasurementFiles[]> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:162]
           ↳ What each configured project reads and writes.
          └─> MeasurementFilesService.map(…)(projectRoot: string): Promise<MeasurementFiles> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:174]
            └─> MeasurementFilesService.read(…): Promise<MeasurementFiles> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:116]
               ↳ What one project's configuration reads and writes; one that cannot be read is said and left uncached.
              └─> ConfigurationService.loadConfiguration(args: LoadConfigurationArguments): Promise<ResolvedCodometerConfiguration> [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:70]
                 ↳ Loads and validates the configuration file at a required path. No ancestor is searched and no default is assumed.
                └─> ConfigurationService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedConfiguration> [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:81]
                   ↳ Loads a configuration and returns the absolute path of the file that answered, for attribution.
                  └─> ConfigurationService.resolveConfiguration(configuration: CodometerConfiguration): ResolvedCodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:130]
                     ↳ Fills in every field a configuration file may leave out.
                    └─> ConfigurationResolverService.resolveConfiguration(configuration: CodometerConfiguration): ResolvedCodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:358]
                       ↳ Fills in every field a configuration file may leave out, so a host's own object takes the same shape.
                      └─> ConfigurationResolverService.resolveLimits(limits: CodometerLimit[] | undefined): ResolvedCodometerLimit[] [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:275]
                         ↳ Gives every limit its severity and a numeric value. Which metric it lands on is decided at measurement.
                        └─> ConfigurationResolverService.map(…)(…): { label: string | undefined; metric: string; severity: CodometerSeverity; value: number; } [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:278]
                          └─> ConfigurationResolverService.parseLimitValue(limit: CodometerLimit): number [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:98]
                             ↳ Reads a limit's value, in decimal units when written as text. Anything unreadable is refused, not coerced to zero.
                            └─> ConfigurationResolverService.parseLimitValueText(metric: string, text: string): number [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:113]
                               ↳ Reads a limit written as text, unit included. The rounding keeps `"0.1 KB"` from arriving as a float artifact.
                              └─> InvalidLimitValueError.constructor(metric: string, value: string): InvalidLimitValueError [projects/ic-suite/codometer/codometer-interface/src/modules/codometer-interface/codometer-interface.constants.ts:40]
```

**5. `PluginService.inferTargets`** — depth ≥ 15 · exported

```text
🚀 PluginService.inferTargets(args: InferTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:81]
   ↳ Infers the measure targets onto each project holding a configuration at the configured path, and the compare targets…
  └─> PluginService.buildTargets(…): Promise<Map<string, InferredTargets>> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:38]
     ↳ Builds every target, comparing only the projects a change report can be made of, and the whole repository on the one…
    └─> TargetsService.buildTargets(args: BuildTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:190]
       ↳ The targets of each project that holds its own configuration.
      └─> MeasurementFilesService.list(args: ListMeasurementFilesArguments): Promise<MeasurementFiles[]> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:162]
         ↳ What each configured project reads and writes.
        └─> MeasurementFilesService.map(…)(projectRoot: string): Promise<MeasurementFiles> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:174]
          └─> MeasurementFilesService.read(…): Promise<MeasurementFiles> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:116]
             ↳ What one project's configuration reads and writes; one that cannot be read is said and left uncached.
            └─> ConfigurationService.loadConfiguration(args: LoadConfigurationArguments): Promise<ResolvedCodometerConfiguration> [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:70]
               ↳ Loads and validates the configuration file at a required path. No ancestor is searched and no default is assumed.
              └─> ConfigurationService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedConfiguration> [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:81]
                 ↳ Loads a configuration and returns the absolute path of the file that answered, for attribution.
                └─> ConfigurationService.resolveConfiguration(configuration: CodometerConfiguration): ResolvedCodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:130]
                   ↳ Fills in every field a configuration file may leave out.
                  └─> ConfigurationResolverService.resolveConfiguration(configuration: CodometerConfiguration): ResolvedCodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:358]
                     ↳ Fills in every field a configuration file may leave out, so a host's own object takes the same shape.
                    └─> ConfigurationResolverService.resolveLimits(limits: CodometerLimit[] | undefined): ResolvedCodometerLimit[] [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:275]
                       ↳ Gives every limit its severity and a numeric value. Which metric it lands on is decided at measurement.
                      └─> ConfigurationResolverService.map(…)(…): { label: string | undefined; metric: string; severity: CodometerSeverity; value: number; } [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:278]
                        └─> ConfigurationResolverService.parseLimitValue(limit: CodometerLimit): number [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:98]
                           ↳ Reads a limit's value, in decimal units when written as text. Anything unreadable is refused, not coerced to zero.
                          └─> ConfigurationResolverService.parseLimitValueText(metric: string, text: string): number [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:113]
                             ↳ Reads a limit written as text, unit included. The rounding keeps `"0.1 KB"` from arriving as a float artifact.
                            └─> InvalidLimitValueError.constructor(metric: string, value: string): InvalidLimitValueError [projects/ic-suite/codometer/codometer-interface/src/modules/codometer-interface/codometer-interface.constants.ts:40]
```

**6. `OptionsService.resolvePluginOptions`** — depth ≥ 4 · exported

```text
🚀 OptionsService.resolvePluginOptions(options: unknown): CodometerPluginOptions [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:105]
   ↳ Resolves the options from an untrusted value, throwing for a missing `projectConfigurationPath`, a build target of…
  └─> OptionsService.readInputs(options: Record<string, unknown>): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:51]
     ↳ Reads inputs from an untrusted record.
    └─> OptionsService.flatMap(…)(this: undefined, entry: unknown): PluginInput[] [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:58]
      └─> OptionsService.isInputObject(value: unknown): value is Exclude<PluginInput, string> [projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:38]
         ↳ Narrows an untrusted value to an Nx input object, such as `{ env }`.
```

**7. `resolvePluginService`** — depth 3 · exported

```text
🚀 resolvePluginService(): Promise<PluginService> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin-context.utilities.ts:31]
   ↳ Resolves the service backing target inference.
  └─> resolvePluginContext(): Promise<INestApplicationContext> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin-context.utilities.ts:43]
     ↳ Returns this process's Nest context, cached on `globalThis`.
    └─> openRunContext(): Promise<INestApplicationContext> [projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin-context.utilities.ts:20]
       ↳ Boots a context for a run, apart from the cached one. Its caller closes it.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `WeighedFilesService.findNotBuilt` | 4 | `WeighedFilesService.flatMap(…)`, `InputsService.matchFiles`, `WeighedFilesService.findNeverBuilt`, `WeighedFilesService.findOld` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:61` |
| `WeighedFilesService.checkBuilt` | 4 | `ConfigurationService.loadConfiguration`, `WeighedFilesService.map(…)`, `WeighedFilesService.findNotBuilt`, `InputNotBuiltError.constructor` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:129` |
| `OptionsService.resolvePluginOptions` | 4 | `OptionsService.refuseBadOptions`, `OptionsService.readString`, `ConfigurationPathRequiredError.constructor`, `OptionsService.readInputs` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:105` |

<details>
<summary>66 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `HashedFilesService.filter(…)` | 4 | `HashedFilesService.filter(…)`, `HashedFilesService.some(…)`, `HashedFilesService.some(…)`, `HashedFilesService.some(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/hashed-files/hashed-files.service.ts:106` |
| `MeasurementFilesService.listRead` | 4 | `ConfigurationSourcesService.list`, `MeasurementFilesService.flatMap(…)`, `WeighedFilesService.listGlobs`, `MeasurementFilesService.filter(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:71` |
| `MeasurementFilesService.read` | 4 | `ConfigurationService.loadConfiguration`, `MeasurementFilesService.listRead`, `MeasurementFilesService.locate`, `MeasurementFilesService.every(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:116` |
| `MeasurementFilesService.list` | 4 | `MeasurementFilesService.map(…)`, `MeasurementFilesService.filter(…)`, `MeasurementFilesService.listIgnored`, `MeasurementFilesService.map(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:162` |
| `WeighedInputsService.list` | 4 | `WeighedInputsService.map(…)`, `WeighedInputsService.some(…)`, `WeighedInputsService.flatMap(…)`, `WeighedInputsService.map(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/modules/weighed-inputs/weighed-inputs.service.ts:59` |
| `TargetsService.listBuildInputs` | 4 | `TargetsService.selectSourceInput`, `TargetsService.addMissing`, `WeighedInputsService.list`, `TargetsService.listNested` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:121` |
| `PluginService.buildTargets` | 4 | `TargetsService.buildTargets`, `WorkspaceProjectService.find`, `ComparedProjectsService.find`, `TargetsService.buildCompareTarget` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:38` |
| `measureBatchExecutor` | 4 | `openRunContext`, `MeasureTaskService.groupTasks`, `MeasureTaskService.measureTask`, `printFailures` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/batch-executor.ts:15` |
| `CompareTaskService.runExecutor` | 3 | `ComparisonService.readArguments`, `ChangesService.report`, `RunService.emitChanges` | `projects/ic-suite/codometer/codometer-nx/src/modules/compare-task/compare-task.service.ts:28` |
| `MeasureTaskService.groupTasks` | 3 | `MeasureTaskService.refuseRemovedCommand`, `MeasureTaskService.describeOptions`, `MeasureTaskService.listOutputs` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:82` |
| `MeasureTaskService.resolveTask` | 3 | `MeasureTaskService.refuseRemovedCommand`, `MeasureTaskService.find(…)`, `MeasureTaskService.listOutputs` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:160` |
| `OptionsService.refuseBadOptions` | 3 | `CommandOptionRemovedError.constructor`, `BuildTargetNameError.constructor`, `OptionRenamedError.constructor` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:83` |
| `TargetsService.map(…)` | 3 | `TargetsService.buildMeasureBuildTarget`, `TargetsService.buildMeasureTarget`, `TargetsService.buildCompareTarget` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:203` |
| `PluginService.inferTargets` | 3 | `OptionsService.resolvePluginOptions`, `PluginService.buildTargets`, `WorkspaceProjectService.findProjects` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin.service.ts:81` |
| `anonymous` | 3 | `resolvePluginService`, `PluginService.inferTargets`, `flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/index.ts:36` |
| `measureExecutor` | 3 | `openRunContext`, `MeasureTaskService.measureTask`, `MeasureTaskService.resolveTask` | `projects/ic-suite/codometer/codometer-nx/src/executors/measure/executor.ts:15` |
| `WeighedFilesService.findNeverBuilt` | 2 | `WeighedFilesService.listGlobs`, `WeighedFilesService.some(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:38` |
| `WeighedFilesService.findOld` | 2 | `WeighedFilesService.filter(…)`, `TaskOutputsService.listIgnored` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:84` |
| `WeighedFilesService.overlaps` | 2 | `WeighedFilesService.map(…)`, `WeighedFilesService.isWithin` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:116` |
| `WeighedFilesService.listGlobs` | 2 | `WeighedFilesService.flatMap(…)`, `WeighedFilesService.filter(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:166` |
| `MeasureTaskService.listOutputs` | 2 | `MeasureTaskService.idsBefore`, `MeasureTaskService.flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:47` |
| `MeasureTaskService.measureTask` | 2 | `WeighedFilesService.checkBuilt`, `RunService.measureDirectory` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:121` |
| `OptionsService.readInputs` | 2 | `OptionsService.isUnknownArray`, `OptionsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:51` |
| `ComparedProjectsService.match` | 2 | `ComparedProjectsService.filter(…)`, `ComparedProjectsService.filter(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/compared-projects/compared-projects.service.ts:27` |
| `ComparedProjectsService.find` | 2 | `ConfigurationService.loadConfiguration`, `ComparedProjectsService.match` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/compared-projects/compared-projects.service.ts:60` |
| `HashedFilesService.isOwned` | 2 | `HashedFilesService.toSorted(…)`, `HashedFilesService.filter(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/hashed-files/hashed-files.service.ts:33` |
| `HashedFilesService.listPatterns` | 2 | `HashedFilesService.readNamedInputs`, `HashedFilesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/hashed-files/hashed-files.service.ts:45` |
| `HashedFilesService.listMissing` | 2 | `HashedFilesService.listPatterns`, `HashedFilesService.filter(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/hashed-files/hashed-files.service.ts:100` |
| `MeasurementFilesService.listIgnored` | 2 | `TaskOutputsService.listIgnored`, `MeasurementFilesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:49` |
| `MeasurementFilesService.locate` | 2 | `MeasurementFilesService.find(…)`, `TaskOutputsService.toOutput` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:97` |
| `WeighedInputsService.leaveOut` | 2 | `WeighedFilesService.findGlobFolder`, `WeighedInputsService.some(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/modules/weighed-inputs/weighed-inputs.service.ts:36` |
| `WeighedInputsService.flatMap(…)` | 2 | `WeighedInputsService.map(…)`, `WeighedInputsService.leaveOut` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/modules/weighed-inputs/weighed-inputs.service.ts:66` |
| `TargetsService.addMissing` | 2 | `HashedFilesService.listMissing`, `TargetsService.map(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:36` |
| `TargetsService.buildMeasureBuildTarget` | 2 | `TargetsService.listBuildInputs`, `TargetsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:52` |
| `TargetsService.buildMeasureTarget` | 2 | `TargetsService.listNested`, `TargetsService.addMissing` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:86` |
| `TargetsService.listNested` | 2 | `TargetsService.filter(…)`, `TargetsService.filter(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:147` |
| `TargetsService.buildTargets` | 2 | `MeasurementFilesService.list`, `TargetsService.map(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:190` |
| `compareExecutor` | 2 | `openRunContext`, `CompareTaskService.runExecutor` | `projects/ic-suite/codometer/codometer-nx/src/executors/compare/executor.ts:15` |
| `WeighedFilesService.some(…)` | 1 | `WeighedFilesService.some(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:51` |
| `WeighedFilesService.some(…)` | 1 | `WeighedFilesService.overlaps` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:52` |
| `WeighedFilesService.filter(…)` | 1 | `WeighedFilesService.some(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:89` |
| `WeighedFilesService.some(…)` | 1 | `WeighedFilesService.holds` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:89` |
| `WeighedFilesService.holds` | 1 | `WeighedFilesService.isWithin` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:102` |
| `WeighedFilesService.map(…)` | 1 | `WeighedFilesService.findGlobFolder` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:117` |
| `WeighedFilesService.findGlobFolder` | 1 | `WeighedFilesService.findIndex(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:154` |
| `WeighedFilesService.flatMap(…)` | 1 | `WeighedFilesService.map(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/weighed-files/weighed-files.service.ts:173` |
| `MeasureTaskService.idsBefore` | 1 | `MeasureTaskService.map(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:48` |
| `MeasureTaskService.flatMap(…)` | 1 | `MeasureTaskService.filter(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:59` |
| `MeasureTaskService.refuseRemovedCommand` | 1 | `CommandOptionRemovedError.constructor` | `projects/ic-suite/codometer/codometer-nx/src/modules/measure-task/measure-task.service.ts:70` |
| `OptionsService.flatMap(…)` | 1 | `OptionsService.isInputObject` | `projects/ic-suite/codometer/codometer-nx/src/modules/options/options.service.ts:58` |
| `ComparedProjectsService.filter(…)` | 1 | `ComparedProjectsService.some(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/compared-projects/compared-projects.service.ts:33` |
| `HashedFilesService.readNamedInputs` | 1 | `HashedFilesService.map(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/hashed-files/hashed-files.service.ts:82` |
| `HashedFilesService.filter(…)` | 1 | `HashedFilesService.isOwned` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/hashed-files/hashed-files.service.ts:108` |
| `HashedFilesService.some(…)` | 1 | `HashedFilesService.matches` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/hashed-files/hashed-files.service.ts:113` |
| `HashedFilesService.some(…)` | 1 | `HashedFilesService.matches` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/hashed-files/hashed-files.service.ts:117` |
| `HashedFilesService.some(…)` | 1 | `HashedFilesService.matches` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/hashed-files/hashed-files.service.ts:120` |
| `MeasurementFilesService.flatMap(…)` | 1 | `TaskOutputsService.toOutput` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:81` |
| `MeasurementFilesService.map(…)` | 1 | `MeasurementFilesService.read` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:174` |
| `MeasurementFilesService.map(…)` | 1 | `MeasurementFilesService.some(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/measurement-files/measurement-files.service.ts:178` |
| `WeighedInputsService.isAbove` | 1 | `WeighedFilesService.findGlobFolder` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/modules/weighed-inputs/weighed-inputs.service.ts:27` |
| `WeighedInputsService.some(…)` | 1 | `WeighedInputsService.isAbove` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/modules/weighed-inputs/weighed-inputs.service.ts:63` |
| `TargetsService.filter(…)` | 1 | `TargetsService.isIn` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:151` |
| `TargetsService.filter(…)` | 1 | `TargetsService.some(…)` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:154` |
| `TargetsService.some(…)` | 1 | `TargetsService.isIn` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/modules/targets/targets.service.ts:154` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin-context.utilities.ts:31` |
| `resolvePluginContext` | 1 | `openRunContext` | `projects/ic-suite/codometer/codometer-nx/src/modules/plugin/plugin-context.utilities.ts:43` |

</details>
<!-- callidescope:end -->
