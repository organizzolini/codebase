<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codometer/codometer-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 779 |
| Files | 198 |
| Calls traced | 926 |
| Call stacks | 90 |
| Deepest stack | 14 |
| Stacks through recursion | 4 |
| Unfollowable calls | 38 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 14 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `ChangesService.report`** — depth ≥ 14 · exported

```text
🚀 ChangesService.report(args: ReportChangesArguments): Promise<BranchReport> [projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:247]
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

**2. `RunService.measureDirectory`** — depth ≥ 14 · exported

```text
🚀 RunService.measureDirectory(options: MeasureCommandOptions, directory: string): Promise<MeasuredDirectory> [projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:368]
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

**3. `SideMeasurementService.measure`** — depth ≥ 14 · orphan-root

```text
🚀 SideMeasurementService.measure(args: string[]): Promise<void> [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/side-measurement/side-measurement.service.ts:73]
   ↳ Measures each project the first file names, and writes the outcomes into the second.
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
<summary>87 more call stacks</summary>

**4. `MeasureService.measure`** — depth ≥ 13 · exported

```text
🚀 MeasureService.measure(args: MeasureArguments): MeasurementResult [projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:292]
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

**5. `RunService.emitChanges`** — depth ≥ 12 · exported

```text
🚀 RunService.emitChanges(…): Promise<void> [projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:289]
   ↳ Renders what a branch changed, by the change types it was compared with, and emits it within `--maximum-characters`.
  └─> RenderService.renderChanges(…): RenderedChanges [projects/ic-suite/codometer/codometer-output/src/modules/render/render.service.ts:35]
     ↳ Renders what a branch changed: problems, changes, other files, unchanged types, bundle sizes, and metrics.
    └─> MetricTablesService.renderSizes({ baselineUrl, sizes }: RenderSizesArguments): string[] [projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:164]
       ↳ The bundle sizes that changed, compared with the latest `main`.
      └─> MetricTablesService.flatMap(…)(this: undefined, project: ProjectMetrics): string[] [projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:170]
        └─> MetricTablesService.renderProjectSizes(project: ProjectMetrics): string[] [projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/metric-tables.service.ts:88]
           ↳ Renders each changed size of one project, saying so where it is new or gone.
          └─> ComparisonService.compare(args: CompareArguments): MetricRow[] [projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:145]
             ↳ Joins one project's two reports.
            └─> ComparisonService.readMetrics(report: CodometerReport | undefined): ComparedMetric[] [projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:119]
               ↳ Pulls every metric out of a report, where there is one.
              └─> ComparisonService.flatMap(…)(this: undefined, target: ReportTarget): ComparedMetric[] [projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:121]
                └─> ComparisonService.readTargetMetrics(target: ReportTarget): ComparedMetric[] [projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:128]
                   ↳ Pulls every metric a target produced out of it, labelled by its limit's name, else its own dotted name.
                  └─> ComparisonService.map(…)(…): { breach: CodometerSeverity | undefined; empty: boolean; label: string; limit: number | undefined; name: string; unit: MetricUnit; value: number; } [projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:129]
                    └─> ComparisonService.readBreach(limits: readonly ReportLimit[]): MetricSeverity | undefined [projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:70]
                       ↳ The worst severity a metric breached: `fail` outranks `warn`, so a metric past both reads as failing.
                      └─> ComparisonService.filter(…)(limit: ReportLimit): boolean [projects/ic-suite/codometer/codometer-output/src/modules/render/modules/metric-tables/modules/comparison/comparison.service.ts:73]
```

**6. `RunService.listConfigurations`** — depth ≥ 12 · exported

```text
🚀 RunService.listConfigurations(…): Promise<ConfigurationRun> [projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:328]
   ↳ Finds and renders the configuration beneath the directory.
  └─> ConfigurationListingService.describeConfigurations(args: DescribeConfigurationsArguments): Promise<ConfiguredTree> [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:100]
     ↳ Resolves the configuration each file in a tree answers with, by its own path, matching a run given that file.
    └─> ConfigurationListingService.findConfigurationFiles(args: DescribeConfigurationsArguments): Promise<DiscoveredConfigurationFiles> [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:122]
       ↳ Finds every file beneath a directory named like the given configuration, using the same gitignore-aware walk as a…
      └─> ConfigurationListingService.resolveWalkExclusions(args: DescribeConfigurationsArguments): Promise<WalkExclusions> [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:72]
         ↳ Resolves the walk's exclusions, falling back to the built-in ones and reporting the failure rather than throwing.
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

**7. `ConfigurationListingService.describeConfigurations`** — depth ≥ 11 · exported

```text
🚀 ConfigurationListingService.describeConfigurations(args: DescribeConfigurationsArguments): Promise<ConfiguredTree> [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:100]
   ↳ Resolves the configuration each file in a tree answers with, by its own path, matching a run given that file.
  └─> ConfigurationListingService.findConfigurationFiles(args: DescribeConfigurationsArguments): Promise<DiscoveredConfigurationFiles> [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:122]
     ↳ Finds every file beneath a directory named like the given configuration, using the same gitignore-aware walk as a…
    └─> ConfigurationListingService.resolveWalkExclusions(args: DescribeConfigurationsArguments): Promise<WalkExclusions> [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:72]
       ↳ Resolves the walk's exclusions, falling back to the built-in ones and reporting the failure rather than throwing.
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

**8. `LanguagesService.analyze`** — depth ≥ 10 · exported

```text
🚀 LanguagesService.analyze(args: AnalyzeLanguagesArguments): LanguageResults [projects/ic-suite/codometer/codometer-core/src/modules/languages/languages.service.ts:85]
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

**9. `ConfigurationListingService.findConfigurationFiles`** — depth ≥ 10 · exported

```text
🚀 ConfigurationListingService.findConfigurationFiles(args: DescribeConfigurationsArguments): Promise<DiscoveredConfigurationFiles> [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:122]
   ↳ Finds every file beneath a directory named like the given configuration, using the same gitignore-aware walk as a…
  └─> ConfigurationListingService.resolveWalkExclusions(args: DescribeConfigurationsArguments): Promise<WalkExclusions> [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:72]
     ↳ Resolves the walk's exclusions, falling back to the built-in ones and reporting the failure rather than throwing.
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

**10. `LanguageCommentsService.measure`** — depth ≥ 9 · exported

```text
🚀 LanguageCommentsService.measure(args: MeasureLanguageCommentsArguments): Record<string, CommentMeasurement[]> [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:191]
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

**11. `TypescriptService.analyze`** — depth ≥ 9 · exported

```text
🚀 TypescriptService.analyze(input: TypescriptInput): TypescriptResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:458]
   ↳ Analyzes TypeScript and JavaScript source files and returns aggregated AST metrics.
  └─> TypescriptService.analyzeFile(args: AnalyzeTypescriptFileArguments): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:85]
     ↳ Read one source file, count its lines and comments, and walk its AST.
    └─> TypescriptService.walkNode(node: tsCompiler.Node, context: TypescriptWalkContext): void (cycle) [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:432]
       ↳ Recursively visits each AST node and dispatches to the appropriate handler.
      └─> TypescriptService.forEachChild(…)(child: tsCompiler.Node): void (cycle) [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:445]
        └─> TypescriptService.forEachChild(…)(child: tsCompiler.Node): void (cycle) [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:452]
          └─> TypescriptService.collectDeclarationComments(node: tsCompiler.Node, context: TypescriptWalkContext): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:114]
             ↳ Measure a documentable declaration's leading JSDoc comment, if it has one.
            └─> DeclarationCommentsService.measure(…): LabeledCommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/declaration-comments.service.ts:134]
               ↳ Measures one declaration's leading JSDoc against every counter naming its kind.
              └─> DeclarationCommentsService.prepare(…): PreparedDeclarationComment | undefined [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/declaration-comments.service.ts:78]
                 ↳ Everything a measurement needs about one node, or `undefined` when there is nothing to measure.
                └─> DeclarationCommentsService.filter(…)(counter: CommentCounter): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/declaration-comments.service.ts:89]
```

**12. `CustomizationService.analyze`** — depth 8 · exported

```text
🚀 CustomizationService.analyze(…): CustomStatisticResult[] [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:111]
   ↳ Count every configured statistic over the discovered files.
  └─> CustomizationService.map(…)(statistic: ResolvedCodometerCustomStatistic): CustomStatisticResult [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:117]
    └─> CustomizationService.buildTreeResult(…): CustomStatisticResult [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:59]
       ↳ Turn a `tree`-selector statistic's breaching directories into its result.
      └─> TreeService.measureBreadth(args: MeasureTreeArguments): TreeBreach[] [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:71]
         ↳ Every judged directory holding more direct entries than the maximum.
        └─> TreeService.filter(…)([directory, names]: [string, Set<string>]): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:74]
          └─> TreeService.isExcluded(directory: string, exclude: string[]): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:46]
             ↳ Whether a directory, or any directory above it, matches an exclusion glob.
            └─> TreeService.some(…)(_segment: string, index: number): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:49]
              └─> TreeService.some(…)(pattern: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:52]
```

**13. `PairingService.code`** — depth ≥ 8 · orphan-root

```text
🚀 PairingService.code(side: Side, item: TreeItem): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:386]
  └─> PairingService.codeOf(…): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:101]
     ↳ An item's own code: a declaration's, else its declaring file's without imports. A `folders` item has none.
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

**14. `HclService.read`** — depth ≥ 8 · orphan-root

```text
🚀 HclService.read(content: string): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/hcl/hcl.service.ts:98]
  └─> SyntaxService.parseHcl(source: string): HclFile [projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:148]
     ↳ The tree of an HCL source. Throws `HclSyntaxError` naming the line.
    └─> HclSyntaxService.parse(source: string): HclFile [projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:271]
       ↳ The tree of a source. Throws `HclSyntaxError` naming the line.
      └─> HclSyntaxService.consumeToken(state: HclParseState, token: HclToken): void [projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:45]
         ↳ Reads a token of a value, which ends with its line or block.
        └─> HclSyntaxService.readStatement(state: HclParseState, token: HclToken): void [projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:104]
           ↳ Reads a token of a statement: its head, or what follows it.
          └─> HclSyntaxService.closeBlock(state: HclParseState, token: HclToken): void [projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:33]
             ↳ Closes the innermost block at its `}`.
            └─> HclSyntaxService.refuseUnfinishedStatement({ head, source }: HclParseState): void [projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:207]
               ↳ Refuses a line that stops before saying what it declares.
              └─> HclSyntaxError.constructor(problem: string, source: string, offset: number): HclSyntaxError [projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.constants.ts:39]
```

**15. `DiscoveryService.discoverFiles`** — depth 7 · exported

```text
🚀 DiscoveryService.discoverFiles(args: DiscoverFilesArguments): DiscoveryResult [projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:307]
   ↳ Returns categorized file path lists for the given codebase root.
  └─> DiscoveryService.listDiscoveredFiles(args: DiscoverFilesArguments): string[] [projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:121]
     ↳ Lists every measurable file under the working directory, sorted so every consumer sees the same order on any machine.
    └─> DiscoveryService.walkDirectory(args: WalkDirectoryArguments): string[] (cycle) [projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:214]
       ↳ Collects every measurable file under one directory.
      └─> DiscoveryService.walkSubdirectory(args: WalkSubdirectoryArguments): string[] (cycle) [projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:255]
         ↳ Descends into a subdirectory unless nothing there counts.
        └─> DiscoveryService.applyDirectoryIgnoreFile(args: WalkDirectoryArguments): WalkDirectoryArguments [projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:56]
           ↳ Folds a directory's `.gitignore` into the rule sets in force, appended last so its patterns outrank the ones above.
          └─> IgnoreRulesService.readScope(args: ReadIgnoreScopeArguments): IgnoreScope | undefined [projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/ignore-rules/ignore-rules.service.ts:94]
             ↳ Reads a rule set from a gitignore-syntax file, or nothing when it is absent so the caller can report it.
            └─> IgnoreRulesService.createScope(args: CreateIgnoreScopeArguments): IgnoreScope [projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/ignore-rules/ignore-rules.service.ts:56]
               ↳ Builds a rule set from patterns in hand.
```

**16. `JupyterService.analyze`** — depth ≥ 7 · exported

```text
🚀 JupyterService.analyze(args: AnalyzeJupyterArguments): JupyterResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/jupyter/jupyter.service.ts:133]
   ↳ Analyze the given notebooks, resolved against the directory.
  └─> PythonService.analyzeContents(args: AnalyzePythonContentsArguments): PythonResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:164]
     ↳ Analyzes Python source with no file of its own. Sources are staged in a temp directory, and run as measured files are.
    └─> PythonService.analyze(args: AnalyzePythonArguments): PythonResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:153]
       ↳ Analyzes Python files relative to the directory.
      └─> PythonService.runScript(args: AnalyzePythonArguments): PythonResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:120]
         ↳ Runs the script over the files. Away from the measured folder it takes absolute paths, and its answers are turned back.
        └─> PythonService.execute(command: string, cwd: string, input: string): string [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:90]
           ↳ Starts the script, and gives what it wrote or throws why it could not.
          └─> PythonService.buildRunError(…): PythonAnalysisError [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:54]
             ↳ Says how a run ended without a result.
            └─> PythonAnalysisError.constructor(command: string, reason: string, isStarted: boolean): PythonAnalysisError [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.constants.ts:45]
```

**17. `LanguageCommentsService.read`** — depth 7 · orphan-root

```text
🚀 LanguageCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:112]
  └─> HclCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hcl-comments/hcl-comments.service.ts:31]
     ↳ Reads every `#`, `//`, and block comment in order.
    └─> BlockCommentsService.read(content: string, linePatterns: readonly RegExp[]): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:99]
       ↳ Reads every block comment and every match of the line patterns, in order.
      └─> BlockCommentsService.flatMap(…)(this: undefined, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:102]
        └─> BlockCommentsService.readMatches(content: string, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:76]
           ↳ Every match of a comment pattern, as a positioned token.
          └─> BlockCommentsService.map(…)(…): { end: number; start: number; token: { line: number; ownLine: boolean; prose: string; source: string; }; } [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:77]
            └─> BlockCommentsService.lineOf(content: string, index: number): number [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:57]
               ↳ The 1-indexed line an offset sits on.
```

**18. `LanguageCommentsService.read`** — depth 7 · orphan-root

```text
🚀 LanguageCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:120]
  └─> SqlCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/sql-comments/sql-comments.service.ts:28]
     ↳ Reads every `--` and block comment in order.
    └─> BlockCommentsService.read(content: string, linePatterns: readonly RegExp[]): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:99]
       ↳ Reads every block comment and every match of the line patterns, in order.
      └─> BlockCommentsService.flatMap(…)(this: undefined, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:102]
        └─> BlockCommentsService.readMatches(content: string, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:76]
           ↳ Every match of a comment pattern, as a positioned token.
          └─> BlockCommentsService.map(…)(…): { end: number; start: number; token: { line: number; ownLine: boolean; prose: string; source: string; }; } [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:77]
            └─> BlockCommentsService.lineOf(content: string, index: number): number [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:57]
               ↳ The 1-indexed line an offset sits on.
```

**19. `HclCommentsService.read`** — depth 6 · exported

```text
🚀 HclCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hcl-comments/hcl-comments.service.ts:31]
   ↳ Reads every `#`, `//`, and block comment in order.
  └─> BlockCommentsService.read(content: string, linePatterns: readonly RegExp[]): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:99]
     ↳ Reads every block comment and every match of the line patterns, in order.
    └─> BlockCommentsService.flatMap(…)(this: undefined, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:102]
      └─> BlockCommentsService.readMatches(content: string, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:76]
         ↳ Every match of a comment pattern, as a positioned token.
        └─> BlockCommentsService.map(…)(…): { end: number; start: number; token: { line: number; ownLine: boolean; prose: string; source: string; }; } [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:77]
          └─> BlockCommentsService.lineOf(content: string, index: number): number [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:57]
             ↳ The 1-indexed line an offset sits on.
```

**20. `SqlCommentsService.read`** — depth 6 · exported

```text
🚀 SqlCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/sql-comments/sql-comments.service.ts:28]
   ↳ Reads every `--` and block comment in order.
  └─> BlockCommentsService.read(content: string, linePatterns: readonly RegExp[]): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:99]
     ↳ Reads every block comment and every match of the line patterns, in order.
    └─> BlockCommentsService.flatMap(…)(this: undefined, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:102]
      └─> BlockCommentsService.readMatches(content: string, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:76]
         ↳ Every match of a comment pattern, as a positioned token.
        └─> BlockCommentsService.map(…)(…): { end: number; start: number; token: { line: number; ownLine: boolean; prose: string; source: string; }; } [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:77]
          └─> BlockCommentsService.lineOf(content: string, index: number): number [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:57]
             ↳ The 1-indexed line an offset sits on.
```

**21. `PythonService.analyzeContents`** — depth ≥ 6 · exported

```text
🚀 PythonService.analyzeContents(args: AnalyzePythonContentsArguments): PythonResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:164]
   ↳ Analyzes Python source with no file of its own. Sources are staged in a temp directory, and run as measured files are.
  └─> PythonService.analyze(args: AnalyzePythonArguments): PythonResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:153]
     ↳ Analyzes Python files relative to the directory.
    └─> PythonService.runScript(args: AnalyzePythonArguments): PythonResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:120]
       ↳ Runs the script over the files. Away from the measured folder it takes absolute paths, and its answers are turned back.
      └─> PythonService.execute(command: string, cwd: string, input: string): string [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:90]
         ↳ Starts the script, and gives what it wrote or throws why it could not.
        └─> PythonService.buildRunError(…): PythonAnalysisError [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:54]
           ↳ Says how a run ended without a result.
          └─> PythonAnalysisError.constructor(command: string, reason: string, isStarted: boolean): PythonAnalysisError [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.constants.ts:45]
```

**22. `LimitsService.evaluate`** — depth ≥ 6 · exported

```text
🚀 LimitsService.evaluate(args: EvaluateLimitsArguments): LimitsEvaluation [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:177]
   ↳ Holds every declared limit against its metric, returning what each found. Unbound limits are collected, not thrown.
  └─> LimitsService.resolve(args: ResolveMetricArguments): MetricBinding [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:141]
     ↳ Points one written path at exactly one measured metric. Ambiguity is refused, never settled by a hidden rule.
    └─> LimitsService.findCandidates(args: ResolveMetricArguments): MetricBinding[] [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:80]
       ↳ Every metric a written path could mean. Targets match by name prefix, never by splitting at the first dot.
      └─> LimitsService.findDefaultCandidate(args: ResolveMetricArguments): MetricBinding | undefined [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:114]
         ↳ The path read as the default target's metric, if one is set. An unmeasured default is refused, not ignored.
        └─> LimitsService.describeTargets(indexes: ReadonlyMap<string, TargetMetricIndex>): string [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:71]
           ↳ Names every measured target, for an error that has to list them.
          └─> LimitsService.map(…)(target: string): string [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:74]
```

**23. `ItemsService.anonymous`** — depth 6 · orphan-root

```text
🚀 ItemsService.anonymous(filePath: string): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:138]
  └─> ItemsService.find(…)(folder: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:139]
    └─> ItemsService.isClosed(folder: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:125]
      └─> ItemsService.some(…)(type: ResolvedCodometerChangeType): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:129]
        └─> ItemsService.matchesAny(globs: string[], filePath: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:308]
           ↳ Whether any glob matches a path. `**` never enters a dot folder.
          └─> ItemsService.some(…)(glob: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:309]
```

**24. `JsonService.read`** — depth 6 · orphan-root

```text
🚀 JsonService.read(content: string, filePath: string): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:314]
  └─> JsonService.countArrayNode(node: unknown[], stats: JsonResult, depth: number): void (cycle) [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:92]
     ↳ Count array nodes and their child values.
    └─> JsonService.countNode(node: unknown, stats: JsonResult, depth: number): void (cycle) [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:108]
       ↳ Recursively count JSON containers, primitives, and nesting depth.
      └─> JsonService.countRecordNode(node: Record<string, unknown>, stats: JsonResult, depth: number): void (cycle) [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:159]
         ↳ Count object nodes and their child values.
        └─> JsonService.countPrimitiveNode(node: unknown, stats: JsonResult, depth: number): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:123]
           ↳ Count scalar values and update primitive stats.
          └─> JsonService.countPrimitiveValue(node: unknown, stats: JsonResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:140]
             ↳ Increment stats for a scalar JSON value.
```

**25. `ComparisonService.readArguments`** — depth 5 · exported

```text
🚀 ComparisonService.readArguments(options: CompareRunOptions): ReportChangesArguments [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/comparison/comparison.service.ts:67]
   ↳ What to compare, refusing flags that cannot say it.
  └─> ConfigurationService.parseDirectoryOption(value: unknown): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:109]
     ↳ Reads a directory option, falling back to the working directory.
    └─> ConfigurationFlagsService.parseDirectoryOption(value: unknown): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:105]
       ↳ Reads a directory option, falling back to the process's working directory as it stands when read.
      └─> ConfigurationFlagsService.parseDefaultedOption(value: unknown, fallback: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:98]
         ↳ Reads an option, returning `fallback` when it was left off. Each command chooses its own fallback.
        └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
           ↳ Reads an option that carries text.
```

**26. `BlockCommentsService.read`** — depth 5 · exported

```text
🚀 BlockCommentsService.read(content: string, linePatterns: readonly RegExp[]): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:99]
   ↳ Reads every block comment and every match of the line patterns, in order.
  └─> BlockCommentsService.flatMap(…)(this: undefined, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:102]
    └─> BlockCommentsService.readMatches(content: string, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:76]
       ↳ Every match of a comment pattern, as a positioned token.
      └─> BlockCommentsService.map(…)(…): { end: number; start: number; token: { line: number; ownLine: boolean; prose: string; source: string; }; } [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:77]
        └─> BlockCommentsService.lineOf(content: string, index: number): number [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:57]
           ↳ The 1-indexed line an offset sits on.
```

**27. `MarkdownService.analyze`** — depth ≥ 5 · exported

```text
🚀 MarkdownService.analyze({ markdownFiles, workingDirectory }: MarkdownInput): MarkdownResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:87]
   ↳ Analyze the given markdown files, resolved against the directory.
  └─> MarkdownService.analyzeContents(contents: string[]): MarkdownResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:105]
     ↳ Analyzes markdown source text with no file of its own, such as a notebook's markdown cells.
    └─> MarkdownService.walk(node: Nodes, result: MarkdownResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:70]
       ↳ Walks every node in a parsed document.
      └─> MarkdownService.countNode(node: Nodes, result: MarkdownResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:51]
         ↳ Records a single node against the running totals.
        └─> MarkdownService.countHeading(node: Heading, result: MarkdownResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:35]
           ↳ Records a heading against the field for its depth.
```

**28. `PythonService.analyze`** — depth ≥ 5 · exported

```text
🚀 PythonService.analyze(args: AnalyzePythonArguments): PythonResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:153]
   ↳ Analyzes Python files relative to the directory.
  └─> PythonService.runScript(args: AnalyzePythonArguments): PythonResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:120]
     ↳ Runs the script over the files. Away from the measured folder it takes absolute paths, and its answers are turned back.
    └─> PythonService.execute(command: string, cwd: string, input: string): string [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:90]
       ↳ Starts the script, and gives what it wrote or throws why it could not.
      └─> PythonService.buildRunError(…): PythonAnalysisError [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:54]
         ↳ Says how a run ended without a result.
        └─> PythonAnalysisError.constructor(command: string, reason: string, isStarted: boolean): PythonAnalysisError [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.constants.ts:45]
```

**29. `TreeService.measureBreadth`** — depth 5 · exported

```text
🚀 TreeService.measureBreadth(args: MeasureTreeArguments): TreeBreach[] [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:71]
   ↳ Every judged directory holding more direct entries than the maximum.
  └─> TreeService.filter(…)([directory, names]: [string, Set<string>]): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:74]
    └─> TreeService.isExcluded(directory: string, exclude: string[]): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:46]
       ↳ Whether a directory, or any directory above it, matches an exclusion glob.
      └─> TreeService.some(…)(_segment: string, index: number): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:49]
        └─> TreeService.some(…)(pattern: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:52]
```

**30. `InputsService.matchFiles`** — depth ≥ 5 · exported

```text
🚀 InputsService.matchFiles(args: MatchInputFilesArguments): string[] [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:242]
   ↳ Lists the files an input holds, sorted, relative to the measured directory.
  └─> InputsService.walk(args: WalkInputArguments): string[] [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:210]
     ↳ Collects every file one directory of the input's tree contributes.
    └─> InputsService.canDescend(args: WalkInputArguments, relativeDirectory: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:46]
       ↳ Whether a directory can hold anything the input's globs claim. A hidden directory is entered only when a glob names it.
      └─> InputsService.some(…)(base: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:52]
        └─> InputsService.leadsToBase(base: string, relativeDirectory: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:123]
           ↳ Whether the directory is on the way down to a glob's literal prefix.
```

**31. `MetricIndexService.index`** — depth 5 · exported

```text
🚀 MetricIndexService.index(targets: readonly MeasuredTarget[]): MetricIndexResult [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:145]
   ↳ Indexes every measured target by name. A repeated name is collected rather than thrown, and the later target is dropped.
  └─> MetricIndexService.buildTargetIndex(target: MeasuredTarget): TargetMetricIndex [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:57]
     ↳ Indexes every metric one target measured, by path. An analysis the target never ran is refused, not compared as zero.
    └─> MetricIndexService.indexLanguage(index: TargetMetricIndex, language: CodeStatisticsResult): void [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:117]
       ↳ Indexes everything language analysis counted.
      └─> MetricIndexService.indexCounters(…): void [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:97]
         ↳ Indexes a group of counters, descending into the nested ones.
        └─> MetricIndexService.addMetric(args: AddMetricArguments): void [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:41]
           ↳ Records one metric.
```

**32. `PairingService.accepts`** — depth ≥ 5 · orphan-root

```text
🚀 PairingService.accepts(before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:246]
  └─> PairingService.areAlike({ code }: PairingState, before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:42]
     ↳ Whether two items share at least half of their code.
    └─> LinesService.areAlike(before: string, after: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:63]
       ↳ Whether at least half of the larger code is lines both have, by length as git weighs a rename, indentation and…
      └─> LinesService.compare(…)(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:67]
        └─> LinesService.weighContent(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:54]
           ↳ A line's length; one of punctuation alone says nothing of its file.
```

**33. `PairingService.accepts`** — depth ≥ 5 · orphan-root

```text
🚀 PairingService.accepts(before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:284]
  └─> PairingService.areAlike({ code }: PairingState, before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:42]
     ↳ Whether two items share at least half of their code.
    └─> LinesService.areAlike(before: string, after: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:63]
       ↳ Whether at least half of the larger code is lines both have, by length as git weighs a rename, indentation and…
      └─> LinesService.compare(…)(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:67]
        └─> LinesService.weighContent(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:54]
           ↳ A line's length; one of punctuation alone says nothing of its file.
```

**34. `PairingService.accepts`** — depth ≥ 5 · orphan-root

```text
🚀 PairingService.accepts(before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:296]
  └─> PairingService.areAlike({ code }: PairingState, before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:42]
     ↳ Whether two items share at least half of their code.
    └─> LinesService.areAlike(before: string, after: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:63]
       ↳ Whether at least half of the larger code is lines both have, by length as git weighs a rename, indentation and…
      └─> LinesService.compare(…)(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:67]
        └─> LinesService.weighContent(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:54]
           ↳ A line's length; one of punctuation alone says nothing of its file.
```

**35. `PairingService.weighs`** — depth 5 · orphan-root

```text
🚀 PairingService.weighs({ type }: TreeItem, filePath: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:394]
  └─> PairingService.some(…)(each: ResolvedCodometerChangeType): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:396]
    └─> ItemsService.isCounted(…): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:299]
       ↳ Whether a file counts for a type's items: one on `ignore` only when the type counts those.
      └─> ItemsService.matchesAny(globs: string[], filePath: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:308]
         ↳ Whether any glob matches a path. `**` never enters a dot folder.
        └─> ItemsService.some(…)(glob: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:309]
```

**36. `LanguageCommentsService.read`** — depth 5 · orphan-root

```text
🚀 LanguageCommentsService.read(content: string, filePath: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:125]
  └─> TypescriptCommentsService.read(content: string, filePath: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:122]
     ↳ Reads every non-JSDoc comment the parse finds, in source order.
    └─> TypescriptCommentsService.flatMap(…)(this: undefined, range: tsCompiler.CommentRange): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:136]
      └─> TypescriptCommentsService.toToken(range: tsCompiler.CommentRange, content: string): CommentToken | undefined [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:101]
         ↳ Turns one comment range into a token, unless it is a JSDoc block.
        └─> TypescriptCommentsService.isJsDoc(range: tsCompiler.CommentRange, source: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:72]
           ↳ Whether this range is a JSDoc block, measured elsewhere.
```

**37. `YamlService.read`** — depth 5 · orphan-root

```text
🚀 YamlService.read(content: string): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:121]
  └─> YamlService.countDocument(document: Document, result: YamlResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:81]
     ↳ Records one document and everything under it.
    └─> YamlService.countCollection(node: unknown, result: YamlResult, depth: number): void (cycle) [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:39]
       ↳ Walks a mapping's pairs or a sequence's items.
      └─> YamlService.countNode(node: unknown, result: YamlResult, depth: number): void (cycle) [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:88]
         ↳ Records one node against the running totals, then walks its children.
        └─> YamlService.countComments(node: Document | Node, result: YamlResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:68]
           ↳ Records the comments attached to one node or document.
```

**38. `DestinationsService.resolveConsoleMarkdown`** — depth 4 · exported

```text
🚀 DestinationsService.resolveConsoleMarkdown(args: ResolveDestinationsArguments): ResolvedMarkdownDestination | undefined [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:186]
   ↳ Which markdown destination the console renders.
  └─> DestinationsService.resolveMarkdown(…): ResolvedMarkdownDestination | undefined [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:100]
     ↳ Which markdown file the badge block goes into, if any.
    └─> DestinationsService.findConfiguredOutput(…): Extract<ResolvedCodometerJsonOutput, { type: Type; }> | Extract<ResolvedCodometerMarkdownOutput, { type: Type; }> | undefined [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:41]
       ↳ Finds the first output of the given type, if the configuration named one.
      └─> DestinationsService.find(…)(…): boolean [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:46]
```

**39. `DestinationsService.resolveDestinations`** — depth 4 · exported

```text
🚀 DestinationsService.resolveDestinations(args: ResolveDestinationsArguments): ResolveDestinationsResult [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:195]
   ↳ Resolves the files this run writes, refusing a bare `--output-*` flag when the configuration names no matching output.
  └─> DestinationsService.resolveJson(…): ResolvedJsonDestination | undefined [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:52]
     ↳ Where the report goes, if this run resolves that destination at all.
    └─> DestinationsService.findConfiguredOutput(…): Extract<ResolvedCodometerJsonOutput, { type: Type; }> | Extract<ResolvedCodometerMarkdownOutput, { type: Type; }> | undefined [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:41]
       ↳ Finds the first output of the given type, if the configuration named one.
      └─> DestinationsService.find(…)(…): boolean [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:46]
```

**40. `CommentsService.measure`** — depth 4 · exported

```text
🚀 CommentsService.measure(args: MeasureCommentsArguments): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:128]
   ↳ Measures every block in a file, breached or not, so lengths show before they become problems. One result per maximum.
  └─> CommentsService.flatMap(…)(this: undefined, block: CommentBlock): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:129]
    └─> CommentsService.readProse(tokens: readonly CommentToken[]): string [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:77]
       ↳ The prose of a run of comment lines, markers already stripped.
      └─> CommentsService.map(…)(token: CommentToken): string [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:79]
```

**41. `TypescriptCommentsService.read`** — depth 4 · exported

```text
🚀 TypescriptCommentsService.read(content: string, filePath: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:122]
   ↳ Reads every non-JSDoc comment the parse finds, in source order.
  └─> TypescriptCommentsService.flatMap(…)(this: undefined, range: tsCompiler.CommentRange): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:136]
    └─> TypescriptCommentsService.toToken(range: tsCompiler.CommentRange, content: string): CommentToken | undefined [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:101]
       ↳ Turns one comment range into a token, unless it is a JSDoc block.
      └─> TypescriptCommentsService.isJsDoc(range: tsCompiler.CommentRange, source: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:72]
         ↳ Whether this range is a JSDoc block, measured elsewhere.
```

**42. `MarkdownService.analyzeContents`** — depth 4 · exported

```text
🚀 MarkdownService.analyzeContents(contents: string[]): MarkdownResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:105]
   ↳ Analyzes markdown source text with no file of its own, such as a notebook's markdown cells.
  └─> MarkdownService.walk(node: Nodes, result: MarkdownResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:70]
     ↳ Walks every node in a parsed document.
    └─> MarkdownService.countNode(node: Nodes, result: MarkdownResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:51]
       ↳ Records a single node against the running totals.
      └─> MarkdownService.countHeading(node: Heading, result: MarkdownResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:35]
         ↳ Records a heading against the field for its depth.
```

**43. `TreeService.measureDepth`** — depth 4 · exported

```text
🚀 TreeService.measureDepth(args: MeasureTreeArguments): TreeBreach[] [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:89]
   ↳ Every shallowest judged directory sitting deeper than the maximum, measured by its deepest judged descendant.
  └─> TreeService.isExcluded(directory: string, exclude: string[]): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:46]
     ↳ Whether a directory, or any directory above it, matches an exclusion glob.
    └─> TreeService.some(…)(_segment: string, index: number): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:49]
      └─> TreeService.some(…)(pattern: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:52]
```

**44. `ReportService.build`** — depth 4 · exported

```text
🚀 ReportService.build(args: BuildReportArguments): CodometerReport [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:108]
   ↳ Builds the report for one measurement. Ordering is fixed, so two runs over one tree produce identical documents.
  └─> ReportService.buildMetrics(…): ReportMetric[] [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:51]
     ↳ Writes out every metric one target measured, in the order counted.
    └─> ReportService.map(…)(limit: EvaluatedLimit): ReportLimit [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:63]
      └─> ReportService.buildLimit(limit: EvaluatedLimit): ReportLimit [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:36]
         ↳ Writes out one limit as the report carries it.
```

**45. `ProjectsService.anonymous`** — depth 4 · orphan-root

```text
🚀 ProjectsService.anonymous(file: FilePaths): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:81]
  └─> ProjectsService.locate(projects: Project[], filePath: string): Project | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:141]
     ↳ The nearest project above a path.
    └─> ProjectsService.toSorted(…)(left: Project, right: Project): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:148]
      └─> ProjectsService.depth({ root }: Project): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:145]
```

**46. `LanguageCommentsService.read`** — depth 4 · orphan-root

```text
🚀 LanguageCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:108]
  └─> CssCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:55]
     ↳ Reads every comment postcss finds, in document order. A stylesheet postcss cannot parse yields none.
    └─> CssCommentsService.walkComments(…)(comment: postcss.Comment): void [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:59]
      └─> CssCommentsService.toBody(comment: Comment): string [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:29]
         ↳ Restores the whitespace postcss split off a comment's text. Both `raws` fields are always set after a real parse.
```

**47. `LanguageCommentsService.read`** — depth 4 · orphan-root

```text
🚀 LanguageCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:130]
  └─> YamlCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:92]
     ↳ Reads every comment the tokenizer found, in the order they appear.
    └─> YamlCommentsService.collectComments(candidate: unknown, scan: YamlCommentScan): void [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:32]
       ↳ Walks one parsed token, recording every comment beneath it.
      └─> YamlCommentsService.isCommentToken(…): boolean [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:59]
         ↳ Whether a parsed token is a comment carrying an offset.
```

**48. `TypescriptService.[tsCompiler.SyntaxKind.ArrowFunction]`** — depth 4 · orphan-root

```text
🚀 TypescriptService.[tsCompiler.SyntaxKind.ArrowFunction](node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:53]
  └─> TypescriptService.handleFunction(node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:278]
     ↳ Increments function, method, async, sync, exported, and generic counts for a function node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**49. `TypescriptService.[tsCompiler.SyntaxKind.EnumDeclaration]`** — depth 4 · orphan-root

```text
🚀 TypescriptService.[tsCompiler.SyntaxKind.EnumDeclaration](node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:58]
  └─> TypescriptService.handleEnum(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:272]
     ↳ Increments enum and exported counts for an enum declaration node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**50. `TypescriptService.[tsCompiler.SyntaxKind.FunctionDeclaration]`** — depth 4 · orphan-root

```text
🚀 TypescriptService.[tsCompiler.SyntaxKind.FunctionDeclaration](node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:60]
  └─> TypescriptService.handleFunction(node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:278]
     ↳ Increments function, method, async, sync, exported, and generic counts for a function node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**51. `TypescriptService.[tsCompiler.SyntaxKind.FunctionExpression]`** — depth 4 · orphan-root

```text
🚀 TypescriptService.[tsCompiler.SyntaxKind.FunctionExpression](node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:62]
  └─> TypescriptService.handleFunction(node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:278]
     ↳ Increments function, method, async, sync, exported, and generic counts for a function node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**52. `TypescriptService.[tsCompiler.SyntaxKind.GetAccessor]`** — depth 4 · orphan-root

```text
🚀 TypescriptService.[tsCompiler.SyntaxKind.GetAccessor](node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:64]
  └─> TypescriptService.handleMethodOrAccessor(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:322]
     ↳ Increments method and async or sync counts for a method or accessor node.
    └─> TypescriptService.hasAsyncKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:356]
       ↳ Returns true when the node has an async modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.AsyncKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:362]
```

**53. `TypescriptService.[tsCompiler.SyntaxKind.InterfaceDeclaration]`** — depth 4 · orphan-root

```text
🚀 TypescriptService.[tsCompiler.SyntaxKind.InterfaceDeclaration](node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:68]
  └─> TypescriptService.handleInterface(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:312]
     ↳ Increments interface, exported, and generic counts for an interface declaration node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**54. `TypescriptService.[tsCompiler.SyntaxKind.MethodDeclaration]`** — depth 4 · orphan-root

```text
🚀 TypescriptService.[tsCompiler.SyntaxKind.MethodDeclaration](node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:70]
  └─> TypescriptService.handleMethodOrAccessor(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:322]
     ↳ Increments method and async or sync counts for a method or accessor node.
    └─> TypescriptService.hasAsyncKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:356]
       ↳ Returns true when the node has an async modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.AsyncKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:362]
```

**55. `TypescriptService.[tsCompiler.SyntaxKind.SetAccessor]`** — depth 4 · orphan-root

```text
🚀 TypescriptService.[tsCompiler.SyntaxKind.SetAccessor](node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:72]
  └─> TypescriptService.handleMethodOrAccessor(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:322]
     ↳ Increments method and async or sync counts for a method or accessor node.
    └─> TypescriptService.hasAsyncKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:356]
       ↳ Returns true when the node has an async modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.AsyncKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:362]
```

**56. `TypescriptService.[tsCompiler.SyntaxKind.TypeAliasDeclaration]`** — depth 4 · orphan-root

```text
🚀 TypescriptService.[tsCompiler.SyntaxKind.TypeAliasDeclaration](node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:74]
  └─> TypescriptService.handleTypeAlias(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:335]
     ↳ Increments exported and generic counts for a type alias declaration node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**57. `TypescriptService.[tsCompiler.SyntaxKind.VariableStatement]`** — depth 4 · orphan-root

```text
🚀 TypescriptService.[tsCompiler.SyntaxKind.VariableStatement](node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:76]
  └─> TypescriptService.handleVariable(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:344]
     ↳ Increments constant and exported counts for a const variable statement.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**58. `CssCommentsService.read`** — depth 3 · exported

```text
🚀 CssCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:55]
   ↳ Reads every comment postcss finds, in document order. A stylesheet postcss cannot parse yields none.
  └─> CssCommentsService.walkComments(…)(comment: postcss.Comment): void [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:59]
    └─> CssCommentsService.toBody(comment: Comment): string [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:29]
       ↳ Restores the whitespace postcss split off a comment's text. Both `raws` fields are always set after a real parse.
```

**59. `YamlCommentsService.read`** — depth 3 · exported

```text
🚀 YamlCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:92]
   ↳ Reads every comment the tokenizer found, in the order they appear.
  └─> YamlCommentsService.collectComments(candidate: unknown, scan: YamlCommentScan): void [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:32]
     ↳ Walks one parsed token, recording every comment beneath it.
    └─> YamlCommentsService.isCommentToken(…): boolean [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:59]
       ↳ Whether a parsed token is a comment carrying an offset.
```

**60. `DiscoveryService.categorize`** — depth 3 · exported

```text
🚀 DiscoveryService.categorize(files: string[]): DiscoveryResult [projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:275]
   ↳ Sorts file paths into analyzer categories. Separate from the walk, so any target's files can be categorized.
  └─> DiscoveryService.filterByExtension(files: string[], extensions: Set<string>): string[] [projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:72]
     ↳ Selects the discovered files whose extension belongs to a category.
    └─> DiscoveryService.filter(…)(filePath: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:76]
```

**61. `SizeService.analyze`** — depth ≥ 3 · exported

```text
🚀 SizeService.analyze(args: AnalyzeSizeArguments): SizeResult [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/size/size.service.ts:72]
   ↳ Measures every file of a target and sums the results.
  └─> SizeService.measureFile(absolutePath: string, compression: CodometerCompression): number [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/size/size.service.ts:52]
     ↳ Measures one file, or fails the run. Skipping a vanished file would understate the total, so failing is the lesser harm.
    └─> SizeService.compress(contents: Buffer, compression: CodometerCompression): number [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/size/size.service.ts:36]
       ↳ Compresses one file's contents and returns the byte count.
```

**62. `PairingService.after`** — depth ≥ 3 · orphan-root

```text
🚀 PairingService.after(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:313]
  └─> PairingService.after(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:306]
    └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:341]
       ↳ A path and a name, as one key.
```

**63. `PairingService.before`** — depth ≥ 3 · orphan-root

```text
🚀 PairingService.before(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:314]
  └─> PairingService.before(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:308]
    └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:341]
       ↳ A path and a name, as one key.
```

**64. `LanguageCommentsService.readHash`** — depth 3 · orphan-root

```text
🚀 LanguageCommentsService.readHash(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:97]
  └─> HashCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hash-comments/hash-comments.service.ts:34]
     ↳ Reads every `#` comment in a file, with its line and its placement.
    └─> HashCommentsService.isShebang(index: number, marker: number, line: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hash-comments/hash-comments.service.ts:27]
       ↳ Whether this is the interpreter line. `#!` on the first line is a kernel instruction, not prose, so it is never a…
```

**65. `CssService.read`** — depth 3 · orphan-root

```text
🚀 CssService.read(content: string): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/css/css.service.ts:74]
  └─> CssService.walk(…)(node: postcss.ChildNode): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/css/css.service.ts:80]
    └─> CssService.countNode(node: ChildNode, result: CssResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/css/css.service.ts:34]
       ↳ Records one node against the running totals.
```

**66. `JupyterService.read`** — depth 3 · orphan-root

```text
🚀 JupyterService.read(content: string): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/jupyter/jupyter.service.ts:91]
  └─> JupyterService.collectCell(cell: z.infer<typeof notebookCellSchema>, parts: NotebookParts): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/jupyter/jupyter.service.ts:45]
     ↳ Record one cell against the running notebook totals.
    └─> JupyterService.readSource(source: string | string[] | undefined): string [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/jupyter/jupyter.service.ts:122]
       ↳ Join a cell's source, which nbformat writes as a string or line array.
```

**67. `ShellService.read`** — depth 3 · orphan-root

```text
🚀 ShellService.read(content: string): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/shell/shell.service.ts:91]
  └─> ShellService.countLine(line: string, result: ShellResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/shell/shell.service.ts:38]
     ↳ Records the constructs one line of shell holds.
    └─> ShellService.countStatements(line: string, result: ShellResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/shell/shell.service.ts:60]
       ↳ Records the constructs a line of shell code holds.
```

**68. `SqlService.read`** — depth 3 · orphan-root

```text
🚀 SqlService.read(content: string): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/sql/sql.service.ts:63]
  └─> SqlService.stripComments(content: string, result: SqlResult): string [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/sql/sql.service.ts:43]
     ↳ Counts the comments in a script and returns the source without them.
    └─> SqlService.replaceAll(…)(): string [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/sql/sql.service.ts:44]
```

**69. `TomlService.read`** — depth 3 · orphan-root

```text
🚀 TomlService.read(content: string): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/toml/toml.service.ts:94]
  └─> TomlService.countLine(line: string, result: TomlResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/toml/toml.service.ts:55]
     ↳ Records the declaration one line of TOML holds.
    └─> TomlService.countKey(line: string, result: TomlResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/toml/toml.service.ts:35]
       ↳ Records a key assignment and whether its value opens an array.
```

**70. `DestinationsService.listOutputPaths`** — depth 2 · exported

```text
🚀 DestinationsService.listOutputPaths(args: ListOutputPathsArguments): string[] [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:167]
   ↳ Lists the files this run writes, relative to the measured directory. These are also excluded from measurement.
  └─> DestinationsService.map(…)(destinationPath: string): string [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:175]
```

**71. `DestinationsService.selectScope`** — depth 2 · exported

```text
🚀 DestinationsService.selectScope(workingDirectory: string): MeasurementScope [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:213]
   ↳ Whether a run covers a whole repository or one project.
  └─> DestinationsService.some(…)(marker: ".git" | "pnpm-workspace.yaml"): boolean [projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:214]
```

**72. `CommentsService.measureText`** — depth 2 · exported

```text
🚀 CommentsService.measureText(args: MeasureCommentTextArguments): CommentMeasurement[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:147]
   ↳ Measures one comment's text against every declared maximum.
  └─> CommentsService.map(…)(…): { breached: boolean; declaration: string; file: string; kind: string; limit: number; line: number; measured: number; severity: CodometerSeverity; unit: CodometerDocumentationUnit; } [projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:149]
```

**73. `HashCommentsService.read`** — depth 2 · exported

```text
🚀 HashCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hash-comments/hash-comments.service.ts:34]
   ↳ Reads every `#` comment in a file, with its line and its placement.
  └─> HashCommentsService.isShebang(index: number, marker: number, line: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hash-comments/hash-comments.service.ts:27]
     ↳ Whether this is the interpreter line. `#!` on the first line is a kernel instruction, not prose, so it is never a…
```

**74. `CssService.analyze`** — depth ≥ 2 · exported

```text
🚀 CssService.analyze({ cssFiles, workingDirectory }: CssInput): CssResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/css/css.service.ts:69]
   ↳ Analyze the given stylesheets, resolved against the directory.
  └─> SourceFilesService.readEach(args: ReadEachArguments): void [projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/source-files/source-files.service.ts:32]
     ↳ Hands each file's text to `read`, resolved against the directory. A file that fails is logged and the rest still run.
```

**75. `JsonService.analyze`** — depth ≥ 2 · exported

```text
🚀 JsonService.analyze(input: JsonInput): JsonResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:305]
   ↳ Analyze JSON files and return structural metrics for their contents.
  └─> SourceFilesService.readEach(args: ReadEachArguments): void [projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/source-files/source-files.service.ts:32]
     ↳ Hands each file's text to `read`, resolved against the directory. A file that fails is logged and the rest still run.
```

**76. `HclService.analyze`** — depth ≥ 2 · exported

```text
🚀 HclService.analyze({ hclFiles, workingDirectory }: HclInput): HclResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/hcl/hcl.service.ts:93]
   ↳ Analyze the given HCL files, resolved against the directory.
  └─> SourceFilesService.readEach(args: ReadEachArguments): void [projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/source-files/source-files.service.ts:32]
     ↳ Hands each file's text to `read`, resolved against the directory. A file that fails is logged and the rest still run.
```

**77. `ShellService.analyze`** — depth ≥ 2 · exported

```text
🚀 ShellService.analyze({ shellFiles, workingDirectory }: ShellInput): ShellResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/shell/shell.service.ts:86]
   ↳ Analyze the given shell scripts, resolved against the directory.
  └─> SourceFilesService.readEach(args: ReadEachArguments): void [projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/source-files/source-files.service.ts:32]
     ↳ Hands each file's text to `read`, resolved against the directory. A file that fails is logged and the rest still run.
```

**78. `SqlService.analyze`** — depth ≥ 2 · exported

```text
🚀 SqlService.analyze({ sqlFiles, workingDirectory }: SqlInput): SqlResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/sql/sql.service.ts:58]
   ↳ Analyze the given SQL scripts, resolved against the directory.
  └─> SourceFilesService.readEach(args: ReadEachArguments): void [projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/source-files/source-files.service.ts:32]
     ↳ Hands each file's text to `read`, resolved against the directory. A file that fails is logged and the rest still run.
```

**79. `TomlService.analyze`** — depth ≥ 2 · exported

```text
🚀 TomlService.analyze({ tomlFiles, workingDirectory }: TomlInput): TomlResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/toml/toml.service.ts:89]
   ↳ Analyze the given TOML documents, resolved against the directory.
  └─> SourceFilesService.readEach(args: ReadEachArguments): void [projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/source-files/source-files.service.ts:32]
     ↳ Hands each file's text to `read`, resolved against the directory. A file that fails is logged and the rest still run.
```

**80. `YamlService.analyze`** — depth ≥ 2 · exported

```text
🚀 YamlService.analyze({ workingDirectory, yamlFiles }: YamlInput): YamlResult [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:116]
   ↳ Analyze the given YAML files, resolved against the directory.
  └─> SourceFilesService.readEach(args: ReadEachArguments): void [projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/source-files/source-files.service.ts:32]
     ↳ Hands each file's text to `read`, resolved against the directory. A file that fails is logged and the rest still run.
```

**81. `CustomizationService.buildSymbolCounters`** — depth 2 · exported

```text
🚀 CustomizationService.buildSymbolCounters(statistics: CustomizationInput["statistics"]): TypescriptSymbolCounter[] [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:172]
   ↳ Picks the counters the TypeScript analyzer tallies during its existing walk, rather than walking files again.
  └─> CustomizationService.flatMap(…)(…): { kinds: CodometerSymbolKind[]; label: string; modifiers: CodometerSymbolModifier[]; patterns: string[]; }[] [projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:175]
```

**82. `BranchMeasurementService.outputSchema`** — depth 2 · orphan-root

```text
🚀 BranchMeasurementService.outputSchema(…): ZodType<{ outcomes: output<ZodUnion<readonly [ZodObject<{ report: ZodObject<{ failures: ZodDefault<ZodArray<ZodObject<{ kind: ZodPipe<ZodEnum<{ input: "input"; limit: "limit"; target: "target"; }>, ZodTransform<"input" | "limit", "input" | "limit" | "target">>; reason: ZodString; subject: ZodString; }, $strip>>>; ta... [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/branch-measurement/branch-measurement.service.ts:95]
  └─> sideOutputSchema(projects: number): z.ZodType<{ outcomes: z.infer<typeof outcomeSchema>[]; }> [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/side-measurement/side-measurement.constants.ts:25]
     ↳ A side's output file: an outcome per project.
```

**83. `PairingService.place`** — depth 2 · orphan-root

```text
🚀 PairingService.place(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:216]
  └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:341]
     ↳ A path and a name, as one key.
```

**84. `PairingService.renamed`** — depth ≥ 2 · orphan-root

```text
🚀 PairingService.renamed(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:218]
  └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:341]
     ↳ A path and a name, as one key.
```

**85. `PairingService.named`** — depth 2 · orphan-root

```text
🚀 PairingService.named(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:220]
  └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:341]
     ↳ A path and a name, as one key.
```

**86. `PairingService.after`** — depth 2 · orphan-root

```text
🚀 PairingService.after(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:237]
  └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:341]
     ↳ A path and a name, as one key.
```

**87. `PairingService.after`** — depth ≥ 2 · orphan-root

```text
🚀 PairingService.after(item: TreeItem): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:267]
  └─> PairingService.key(side: Side, item: TreeItem): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:260]
```

**88. `PairingService.before`** — depth ≥ 2 · orphan-root

```text
🚀 PairingService.before(item: TreeItem): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:268]
  └─> PairingService.key(side: Side, item: TreeItem): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:260]
```

**89. `PairingService.named`** — depth 2 · orphan-root

```text
🚀 PairingService.named(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:274]
  └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:341]
     ↳ A path and a name, as one key.
```

**90. `TypescriptService.[tsCompiler.SyntaxKind.ImportDeclaration]`** — depth 2 · orphan-root

```text
🚀 TypescriptService.[tsCompiler.SyntaxKind.ImportDeclaration](node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:66]
  └─> TypescriptService.handleImport(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:298]
     ↳ Increments import count and tracks the external package name if applicable.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PairingService.claimsOf` | 8 | `OwnershipService.pathPrefixOf`, `PairingService.filter(…)`, `PairingService.flatMap(…)`, `PairingService.flatMap(…)`, `PairingService.map(…)`, `PairingService.filter(…)`, `PairingService.groupBy(…)`, `PairingService.groupBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:56` |
| `ClassificationService.classify` | 8 | `ClassificationService.setAsideUnreadable`, `PairingService.pair`, `DecisionsService.decide`, `ClassificationService.toRows`, `UnlistedService.find`, `ClassificationService.filter(…)`, `ClassificationService.failuresOf`, `ClassificationService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:245` |
| `ProjectMetricsService.selectTargets` | 8 | `ProjectsService.list`, `ProjectsService.pair`, `ProjectsService.locate`, `ProjectMetricsService.cover`, `ProjectMetricsService.find(…)`, `ProjectMetricsService.find(…)`, `ProjectMetricsService.toSorted(…)`, `ProjectMetricsService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:181` |

<details>
<summary>401 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ChangesService.assemble` | 8 | `ProjectMetricsService.collectMetrics`, `ProjectReportsService.list`, `ChangesService.map(…)`, `ProjectsService.findTouched`, `BundleSizesService.weigh`, `ChangesService.unique`, `ChangesService.attribute`, `ChangesService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:67` |
| `ChangesService.report` | 8 | `ChangesService.openBranch`, `ChangesService.scope`, `ClassificationService.classify`, `ItemsService.find`, `BranchMeasurementService.measure`, `ProjectMetricsService.prepare`, `ChangesService.assemble`, `SnapshotsService.remove` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:247` |
| `MeasureService.measure` | 8 | `CustomizationService.buildCommentCounters`, `CustomizationService.buildSymbolCounters`, `MeasureService.measureInput`, `MeasureService.describeFailure`, `MetricIndexService.index`, `LimitsService.evaluate`, `MeasureService.find(…)`, `MeasureService.combineFailures` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:292` |
| `RunService.planMeasurement` | 8 | `ConfigurationService.selectMode`, `RunService.readConfiguration`, `RunService.applyInputsOverride`, `SourceScopeService.narrow`, `ConfigurationService.resolveFormat`, `DestinationsService.resolveDestinations`, `DestinationsService.resolveConsoleMarkdown`, `DestinationsService.listOutputPaths` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:166` |
| `RunService.measureDirectory` | 8 | `RunService.planMeasurement`, `MeasureService.measure`, `DeliveryService.deliver`, `ReportService.build`, `DestinationsService.selectScope`, `RunService.failsRun`, `RunService.findFindings`, `RunService.describeFindings` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:368` |
| `ContentsService.readCode` | 7 | `EntriesService.readEntry`, `ContentsService.flatMap(…)`, `SyntaxService.importsOf`, `ContentsService.importedNames`, `ContentsService.filter(…)`, `ContentsService.map(…)`, `ContentsService.withoutSpans` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:98` |
| `PairingService.pairOfType` | 7 | `PairingService.matchFolders`, `PairingService.matchPlace`, `PairingService.matchIdentical`, `PairingService.matchPath`, `PairingService.matchName`, `PairingService.map(…)`, `PairingService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:321` |
| `InputsService.matchFiles` | 7 | `InputsService.findBoundary`, `InputsService.sitsInsideBoundary`, `InputOutsideRepositoryError.constructor`, `InputsService.readInputPrefix`, `InputsService.walk`, `InputsService.map(…)`, `InputsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:242` |
| `BundleSizesService.weighProject` | 6 | `BundleSizesService.readSaved`, `ReportsService.read`, `BundleSizesService.explainMissing`, `BundleSizesService.explainBaseline`, `BundleSizesService.bytesOf`, `BundleSizesService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:150` |
| `ReportLocationsService.locate` | 6 | `ReportLocationsService.findConfiguration`, `ConfigurationService.loadConfiguration`, `DestinationsService.resolveDestinations`, `ReportLocationsService.weighsOutput`, `ReportLocationsService.fail`, `ReportLocationsService.relative` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/modules/report-locations/report-locations.service.ts:58` |
| `ProjectReportsService.openBefore` | 6 | `ProjectReportsService.find(…)`, `SnapshotsService.prepare`, `ProjectReportsService.readConfigurationName`, `ProjectsService.list`, `ProjectsService.locate`, `explainUnknownNames` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/modules/project-reports/project-reports.service.ts:92` |
| `UnlistedService.find` | 6 | `UnlistedService.filter(…)`, `UnlistedService.filter(…)`, `UnlistedService.isSkipped`, `UnlistedService.isAccounted`, `UnlistedService.isSameCode`, `UnlistedService.findRewritten` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:131` |
| `DiscoveryService.categorize` | 6 | `DiscoveryService.filter(…)`, `DiscoveryService.filterByExtension`, `DiscoveryService.filter(…)`, `DiscoveryService.filter(…)`, `DiscoveryService.filter(…)`, `DiscoveryService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:275` |
| `TypescriptService.walkNode` | 6 | `TypescriptService.countSymbols`, `TypescriptService.collectDeclarationComments`, `TypescriptService.handleClass`, `TypescriptService.forEachChild(…)`, `TypescriptService.dispatchNode`, `TypescriptService.forEachChild(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:432` |
| `MeasureService.analyzeFiles` | 6 | `LanguagesService.analyze`, `SizeService.analyze`, `CustomizationService.analyze`, `MeasureService.getFolderCount`, `MeasureService.buildJavascriptStatistics`, `MeasureService.buildTypescriptStatistics` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:60` |
| `RunService.listConfigurations` | 6 | `UnsupportedConfigurationFormatError.constructor`, `ConfigurationService.requireConfigurationPath`, `ConfigurationListingService.describeConfigurations`, `RenderConfigurationService.render`, `RenderConfigurationService.toLimitRows`, `RunService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:328` |
| `BranchMeasurementService.measure` | 5 | `BranchMeasurementService.flatMap(…)`, `BranchMeasurementService.map(…)`, `BranchMeasurementService.flatMap(…)`, `SidesService.exchange`, `BranchMeasurementService.matchOutcomes` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/branch-measurement/branch-measurement.service.ts:82` |
| `ProjectsService.buildHoldsFile` | 5 | `ProjectsService.nameRoot`, `ProjectsService.list`, `ProjectsService.some(…)`, `ProjectsService.find(…)`, `ProjectsService.pair` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:60` |
| `ProjectReportsService.list` | 5 | `ProjectReportsService.map(…)`, `ProjectReportsService.listPairs`, `ProjectReportsService.some(…)`, `ProjectReportsService.openBefore`, `ProjectReportsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/modules/project-reports/project-reports.service.ts:164` |
| `HclSyntaxService.readStatement` | 5 | `HclSyntaxService.refuseUnfinishedStatement`, `HclSyntaxService.startAttribute`, `HclSyntaxService.openBlock`, `HclSyntaxService.closeBlock`, `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:104` |
| `NamesService.prefixOf` | 5 | `NamesService.declarationOf`, `NamesService.filter(…)`, `SyntaxService.query`, `NamesService.findLast(…)`, `SyntaxService.readValue` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:100` |
| `ItemsService.itemsOfFile` | 5 | `ItemsService.filter(…)`, `ItemsService.readTree`, `ItemsService.projectOf`, `SyntaxService.query`, `NamesService.name` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:143` |
| `OwnershipService.folderOwners` | 5 | `OwnershipService.filter(…)`, `OwnershipService.filter(…)`, `OwnershipService.map(…)`, `OwnershipService.some(…)`, `OwnershipService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:28` |
| `DecisionsService.giveFilesAnOwner` | 5 | `DecisionsService.map(…)`, `DecisionsService.filter(…)`, `ItemsService.matchesAny`, `DecisionsService.filter(…)`, `OwnershipService.ownersOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:125` |
| `DecisionsService.isOwnedCodeEdited` | 5 | `ContentsService.isSame`, `DecisionsService.bothSidesOf`, `DecisionsService.filter(…)`, `DecisionsService.filter(…)`, `DecisionsService.sortedCode` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:174` |
| `DecisionsService.decide` | 5 | `ContentsService.isSame`, `DecisionsService.bothSidesOf`, `DecisionsService.giveFilesAnOwner`, `DecisionsService.decidePair`, `DecisionsService.listedChange` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:296` |
| `PairingService.matchFolders` | 5 | `PairingService.sharingFolders`, `PairingService.matchBy`, `PairingService.matchContents(…)`, `PairingService.matchContents`, `PairingService.matchContents(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:215` |
| `ChangesService.scope` | 5 | `ProjectsService.nameRoot`, `ChangesService.refuseNothing`, `ChangesService.changedPathsOf`, `ProjectsService.findFolderNow`, `ProjectsService.buildHoldsFile` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:202` |
| `BlockCommentsService.read` | 5 | `BlockCommentsService.readBlocks`, `BlockCommentsService.filter(…)`, `BlockCommentsService.flatMap(…)`, `BlockCommentsService.map(…)`, `BlockCommentsService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:99` |
| `JsonService.countNode` | 5 | `JsonService.isArrayNode`, `JsonService.countArrayNode`, `JsonService.isRecordNode`, `JsonService.countRecordNode`, `JsonService.countPrimitiveNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:108` |
| `JupyterService.analyze` | 5 | `JupyterService.collectParts`, `JsonService.analyze`, `PythonService.analyzeContents`, `MarkdownService.analyzeContents`, `JupyterService.countHeadings` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/jupyter/jupyter.service.ts:133` |
| `TypescriptService.createEmptyResult` | 5 | `TypescriptService.seedDeclarationCommentCounts`, `TypescriptService.filter(…)`, `TypescriptService.map(…)`, `TypescriptService.filter(…)`, `TypescriptService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:183` |
| `LanguagesService.analyzeParsedLanguages` | 5 | `CssService.analyze`, `JsonService.analyze`, `JupyterService.analyze`, `MarkdownService.analyze`, `YamlService.analyze` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/languages.service.ts:51` |
| `LanguagesService.analyze` | 5 | `PythonService.analyze`, `LanguageCommentsService.measure`, `LanguagesService.analyzeParsedLanguages`, `PatternLanguagesService.analyze`, `TypescriptService.analyze` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/languages.service.ts:85` |
| `LimitsService.resolve` | 5 | `LimitsService.findCandidates`, `UnboundMetricError.constructor`, `LimitsService.describeTargets`, `LimitsService.map(…)`, `EmptyTargetError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:141` |
| `MeasureService.measureInput` | 5 | `MeasureService.discoverInputFiles`, `MeasureService.runsAnalysis`, `MeasureService.analyzeFiles`, `DiscoveryService.categorize`, `SizeService.analyze` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:239` |
| `RunService.emitChanges` | 5 | `ConfigurationService.parseOptionalOption`, `RenderService.renderChanges`, `DocumentsService.wrap`, `DocumentsService.emit`, `RunService.readDestination` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:289` |
| `ProjectsService.findFolderNow` | 4 | `ProjectsService.nameRoot`, `ProjectsService.some(…)`, `ProjectsService.list`, `ProjectsService.listMoves` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:90` |
| `ProjectsService.findTouched` | 4 | `ProjectsService.listSides`, `ProjectsService.pair`, `ProjectsService.locate`, `ProjectsService.find(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:102` |
| `ProjectReportsService.listPairs` | 4 | `ProjectsService.pairAll`, `ProjectReportsService.toSorted(…)`, `ProjectReportsService.filter(…)`, `ProjectReportsService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/modules/project-reports/project-reports.service.ts:72` |
| `SyntaxService.parse` | 4 | `SyntaxService.isScript`, `ScriptSyntaxService.parse`, `SyntaxService.parseHcl`, `SyntaxParseError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:127` |
| `NamesService.identifierOf` | 4 | `NamesService.hclIdentifierOf`, `NamesService.namingPartOf`, `NamesService.isNode`, `SyntaxService.readValue` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:55` |
| `NamesService.name` | 4 | `NamesService.selectedName`, `NamesService.nameFromSource`, `NamesService.withoutSuffix`, `NamesService.prefixOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:151` |
| `ItemsService.find` | 4 | `ItemsService.startSearch`, `ItemsService.folderCloser`, `ItemsService.findFolderItems`, `ItemsService.findFileItems` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:283` |
| `PairingService.giveFolders` | 4 | `PairingService.toSorted(…)`, `PairingService.groupBy(…)`, `PairingService.groupBy`, `PairingService.settle` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:124` |
| `ClassificationService.setAsideUnreadable` | 4 | `ClassificationService.unreadablePaths`, `ClassificationService.map(…)`, `ClassificationService.filter(…)`, `ClassificationService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:136` |
| `SourceScopeService.narrow` | 4 | `SourceScopeService.filter(…)`, `SourceScopeService.map(…)`, `SourceScopeService.filter(…)`, `SourceScopeService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/source-scope/source-scope.service.ts:41` |
| `ChangesService.refuseNothing` | 4 | `ChangesService.map(…)`, `ChangesService.filter(…)`, `NothingComparedError.constructor`, `MissingComparedProjectError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:183` |
| `ComparisonService.readArguments` | 4 | `ConfigurationService.parseOptionalOption`, `ComparisonService.refuseCharacterLimit`, `ConfigurationService.parseDirectoryOption`, `ComparisonService.readBaseline` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/comparison/comparison.service.ts:67` |
| `CommentsService.flatMap(…)` | 4 | `CommentsService.readProse`, `CommentsService.measureText`, `CommentsService.toExcerpt`, `CommentsService.readSource` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:129` |
| `TypescriptCommentsService.toToken` | 4 | `TypescriptCommentsService.isJsDoc`, `TypescriptCommentsService.lineOf`, `TypescriptCommentsService.isOwnLine`, `TypescriptCommentsService.toProse` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:101` |
| `TypescriptCommentsService.read` | 4 | `TypescriptCommentsService.getScriptKind`, `TypescriptCommentsService.collectComments`, `TypescriptCommentsService.flatMap(…)`, `TypescriptCommentsService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:122` |
| `DiscoveryService.listDiscoveredFiles` | 4 | `DiscoveryService.walkDirectory`, `DiscoveryService.readExcludeFromScopes`, `DiscoveryService.readAncestorScopes`, `DiscoveryService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:121` |
| `DiscoveryService.walkDirectory` | 4 | `DiscoveryService.readDirectoryEntries`, `DiscoveryService.applyDirectoryIgnoreFile`, `DiscoveryService.walkSubdirectory`, `DiscoveryService.isIgnoredPath` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:214` |
| `JsonService.consumeJsoncCharacter` | 4 | `JsonService.handleLineCommentState`, `JsonService.handleBlockCommentState`, `JsonService.handleStringState`, `JsonService.consumeCharacterOutsideComments` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:63` |
| `PythonService.runScript` | 4 | `PythonService.map(…)`, `PythonService.execute`, `PythonService.readResult`, `PythonService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:120` |
| `PatternLanguagesService.analyze` | 4 | `HclService.analyze`, `ShellService.analyze`, `SqlService.analyze`, `TomlService.analyze` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/pattern-languages.service.ts:36` |
| `DeclarationCommentsService.prepare` | 4 | `DeclarationCommentsService.filter(…)`, `DeclarationCommentsService.getJsDocRange`, `DeclarationCommentsService.getDeclarationName`, `DeclarationCommentsService.readProse` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/declaration-comments.service.ts:78` |
| `TreeService.measureBreadth` | 4 | `TreeService.toSorted(…)`, `TreeService.map(…)`, `TreeService.filter(…)`, `TreeService.collectEntries` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:71` |
| `TreeService.measureDepth` | 4 | `TreeService.collectEntries`, `TreeService.isExcluded`, `TreeService.toSorted(…)`, `TreeService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:89` |
| `CustomizationService.buildTreeResult` | 4 | `CustomizationService.filter(…)`, `TreeService.measureDepth`, `TreeService.measureBreadth`, `CustomizationService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:59` |
| `InputsService.walk` | 4 | `InputsService.readEntries`, `InputsService.resolveEntryKind`, `InputsService.canDescend`, `InputsService.isMatched` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:210` |
| `ConfigurationListingService.findConfigurationFiles` | 4 | `ConfigurationListingService.resolveWalkExclusions`, `DiscoveryService.discoverFiles`, `ConfigurationListingService.toSorted(…)`, `ConfigurationListingService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:122` |
| `RunService.describeFindings` | 4 | `RunService.map(…)`, `RunService.enforcedFailures`, `RunService.map(…)`, `RunService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:101` |
| `SideMeasurementService.readArguments` | 4 | `ConfigurationService.loadConfiguration`, `SourceScopeService.narrow`, `DestinationsService.resolveDestinations`, `DestinationsService.listOutputPaths` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/side-measurement/side-measurement.service.ts:43` |
| `BundleSizesService.explainMissing` | 3 | `BundleSizesService.bytesOf`, `BundleSizesService.explainUnknown`, `explainMissingReport` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:73` |
| `BundleSizesService.weigh` | 3 | `BundleSizesService.map(…)`, `BundleSizesService.flatMap(…)`, `BundleSizesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:202` |
| `ProjectsService.list` | 3 | `ProjectsService.map(…)`, `ProjectsService.filter(…)`, `ProjectsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:126` |
| `ProjectsService.pair` | 3 | `ProjectsService.listMoves`, `ProjectsService.map(…)`, `ProjectsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:157` |
| `ProjectReportsService.isRenamed` | 3 | `ProjectReportsService.flatMap(…)`, `ProjectReportsService.some(…)`, `ProjectReportsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/modules/project-reports/project-reports.service.ts:54` |
| `HclSyntaxService.readToken` | 3 | `HclSyntaxError.constructor`, `HclSyntaxService.readString`, `HclSyntaxService.find(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:183` |
| `HclSyntaxService.parse` | 3 | `HclSyntaxService.tokenize`, `HclSyntaxService.consumeToken`, `HclSyntaxService.finish` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:271` |
| `SyntaxService.spanOf` | 3 | `SyntaxService.statementOf`, `SyntaxService.map(…)`, `SyntaxService.decoratorsOf` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:73` |
| `SyntaxService.importsOf` | 3 | `SyntaxService.isScript`, `ScriptSyntaxService.parse`, `SyntaxService.query` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:108` |
| `SyntaxService.query` | 3 | `SyntaxService.isEsqueryNode`, `SyntaxService.traverse(…)`, `SyntaxService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:153` |
| `ItemsService.filter(…)` | 3 | `ItemsService.reaches`, `ItemsService.matchesAny`, `ItemsService.isCounted` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:60` |
| `ContentsService.readDeclaration` | 3 | `ContentsService.filter(…)`, `ContentsService.map(…)`, `EntriesService.readEntry` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:138` |
| `LinesService.areAlike` | 3 | `LinesService.compare(…)`, `LinesService.compare`, `LinesService.trimLines` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:63` |
| `OwnershipService.stemOwners` | 3 | `OwnershipService.filter(…)`, `OwnershipService.map(…)`, `OwnershipService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:62` |
| `OwnershipService.ownersOf` | 3 | `OwnershipService.filter(…)`, `OwnershipService.stemOwners`, `OwnershipService.folderOwners` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:84` |
| `DecisionsService.countEdits` | 3 | `DecisionsService.reduce(…)`, `LinesService.countDiffering`, `ContentsService.readDeclaration` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:80` |
| `PairingService.settle` | 3 | `PairingService.groupBy(…)`, `PairingService.groupBy`, `PairingService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:348` |
| `PairingService.sharingFolders` | 3 | `PairingService.groupBy(…)`, `PairingService.groupBy`, `PairingService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:374` |
| `PairingService.pair` | 3 | `PairingService.start`, `PairingService.map(…)`, `PairingService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:408` |
| `PairingService.flatMap(…)` | 3 | `PairingService.pairOfType`, `PairingService.filter(…)`, `PairingService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:414` |
| `ClassificationService.failuresOf` | 3 | `ClassificationService.map(…)`, `ClassificationService.map(…)`, `ClassificationService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:44` |
| `ClassificationService.linkTo` | 3 | `ClassificationService.some(…)`, `ClassificationService.toSorted(…)`, `ClassificationService.pathOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:110` |
| `ClassificationService.toRows` | 3 | `ClassificationService.linkTo`, `ClassificationService.isRowHeld`, `ClassificationService.sort` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:195` |
| `ProjectMetricsService.collectMetrics` | 3 | `ProjectMetricsService.reportOf`, `ProjectMetricsService.failuresOf`, `ProjectMetricsService.failureOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:304` |
| `ProjectMetricsService.prepare` | 3 | `ProjectMetricsService.map(…)`, `ProjectMetricsService.selectTargets`, `ProjectMetricsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:343` |
| `ChangesService.openBranch` | 3 | `ConfigurationService.loadConfiguration`, `MissingChangesError.constructor`, `SnapshotsService.open` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:154` |
| `YamlCommentsService.read` | 3 | `YamlCommentsService.collectComments`, `YamlCommentsService.map(…)`, `YamlCommentsService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:92` |
| `DiscoveryService.walkSubdirectory` | 3 | `DiscoveryService.isExhaustivelyExcluded`, `DiscoveryService.isIgnoredPath`, `DiscoveryService.walkDirectory` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:255` |
| `JsonService.parseDocuments` | 3 | `JsonService.map(…)`, `JsonService.filter(…)`, `JsonService.stripJsoncComments` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:255` |
| `JsonService.read` | 3 | `JsonService.filter(…)`, `JsonService.parseDocuments`, `JsonService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:314` |
| `HclService.read` | 3 | `SyntaxService.parseHcl`, `HclService.countLine`, `HclService.countBlocks` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/hcl/hcl.service.ts:98` |
| `SqlService.read` | 3 | `SqlService.stripComments`, `SqlService.filter(…)`, `SqlService.countKeywords` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/sql/sql.service.ts:63` |
| `TypescriptService.analyzeFile` | 3 | `TypescriptService.getScriptKind`, `TypescriptService.scanComments`, `TypescriptService.walkNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:85` |
| `TypescriptService.handleFunction` | 3 | `TypescriptService.hasExportKeyword`, `TypescriptService.hasAsyncKeyword`, `TypescriptService.hasTypeParameters` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:278` |
| `TypescriptService.analyze` | 3 | `TypescriptService.createEmptyResult`, `TypescriptService.analyzeFile`, `TypescriptService.getCountersForFile` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:458` |
| `CustomizationService.map(…)` | 3 | `CustomizationService.buildCommentResult`, `CustomizationService.buildTreeResult`, `CustomizationService.countMatches` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:117` |
| `LimitsService.findDefaultCandidate` | 3 | `UnboundMetricError.constructor`, `LimitsService.describeTargets`, `LimitsService.bind` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:114` |
| `MeasureService.discoverInputFiles` | 3 | `DiscoveryService.discoverFiles`, `InputsService.matchFiles`, `MeasureService.excludeOutputPaths` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:184` |
| `ReportService.buildMetrics` | 3 | `ReportService.buildMetricName`, `ReportService.map(…)`, `ReportService.readUnit` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:51` |
| `RunService.findFindings` | 3 | `RunService.filter(…)`, `RunService.filter(…)`, `RunService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:149` |
| `SideMeasurementService.measure` | 3 | `SideMeasurementService.readArguments`, `ReportService.build`, `MeasureService.measure` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/side-measurement/side-measurement.service.ts:73` |
| `BundleSizesService.readSaved` | 2 | `BundleSizesService.find(…)`, `ReportsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:127` |
| `ProjectsService.locate` | 2 | `ProjectsService.filter(…)`, `ProjectsService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:141` |
| `ProjectsService.pairAll` | 2 | `ProjectsService.pair`, `ProjectsService.listSides` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:172` |
| `DestinationsService.resolveMarkdown` | 2 | `DestinationsService.findConfiguredOutput`, `DestinationsService.resolvePath` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:100` |
| `DestinationsService.listOutputPaths` | 2 | `DestinationsService.map(…)`, `DestinationsService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:167` |
| `DestinationsService.resolveDestinations` | 2 | `DestinationsService.resolveJson`, `DestinationsService.resolveMarkdown` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:195` |
| `ProjectReportsService.map(…)` | 2 | `ReportLocationsService.locate`, `ProjectReportsService.isRenamed` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/modules/project-reports/project-reports.service.ts:178` |
| `HclSyntaxService.closeBlock` | 2 | `HclSyntaxService.refuseUnfinishedStatement`, `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:33` |
| `HclSyntaxService.consumeToken` | 2 | `HclSyntaxService.readStatement`, `HclSyntaxService.trackBracket` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:45` |
| `HclSyntaxService.finish` | 2 | `HclSyntaxError.constructor`, `HclSyntaxService.refuseUnfinishedStatement` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:66` |
| `HclSyntaxService.openBlock` | 2 | `HclSyntaxError.constructor`, `HclSyntaxService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:83` |
| `HclSyntaxService.readString` | 2 | `HclSyntaxService.readStringPart`, `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:137` |
| `ScriptSyntaxService.parse` | 2 | `ScriptSyntaxService.read`, `ScriptSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/script-syntax/script-syntax.service.ts:53` |
| `SyntaxService.traverse(…)` | 2 | `SyntaxService.isSyntaxNode`, `SyntaxService.spanOf` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:167` |
| `NamesService.declarationOf` | 2 | `NamesService.findLast(…)`, `SyntaxService.query` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:34` |
| `NamesService.selectedName` | 2 | `SyntaxService.query`, `SyntaxService.readValue` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:119` |
| `ItemsService.findFileItems` | 2 | `ItemsService.filter(…)`, `ItemsService.itemsOfFile` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:52` |
| `ItemsService.flatMap(…)` | 2 | `ItemsService.map(…)`, `ItemsService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:93` |
| `ItemsService.filter(…)` | 2 | `ItemsService.matchesAny`, `ItemsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:96` |
| `ItemsService.map(…)` | 2 | `NamesService.name`, `ItemsService.projectOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:103` |
| `ItemsService.anonymous` | 2 | `ItemsService.find(…)`, `ItemsService.ancestorsOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:138` |
| `ItemsService.readTree` | 2 | `EntriesService.readEntry`, `SyntaxService.parse` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:218` |
| `ItemsService.startSearch` | 2 | `ProjectsService.list`, `ItemsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:250` |
| `LinesService.countDiffering` | 2 | `LinesService.compare(…)`, `LinesService.compare` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:77` |
| `OwnershipService.some(…)` | 2 | `OwnershipService.holdsPath`, `OwnershipService.depthOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:47` |
| `OwnershipService.sitsInside` | 2 | `OwnershipService.holdsPath`, `OwnershipService.stemOwners` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:110` |
| `DecisionsService.changeOf` | 2 | `DecisionsService.isPairEdited`, `DecisionsService.isPointedElsewhere` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:61` |
| `DecisionsService.decidePair` | 2 | `DecisionsService.changeOf`, `DecisionsService.countEdits` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:99` |
| `DecisionsService.isPairEdited` | 2 | `DecisionsService.isDeclarationEdited`, `DecisionsService.isOwnedCodeEdited` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:206` |
| `DecisionsService.isPointedElsewhere` | 2 | `ContentsService.isSame`, `DecisionsService.bothSidesOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:222` |
| `DecisionsService.sortedCode` | 2 | `ContentsService.readCode`, `ContentsService.sideOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:267` |
| `PairingService.flatMap(…)` | 2 | `OwnershipService.pathPrefixOf`, `PairingService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:69` |
| `PairingService.filter(…)` | 2 | `PairingService.reduce(…)`, `PairingService.every(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:80` |
| `PairingService.codeOf` | 2 | `ContentsService.readDeclaration`, `ContentsService.readCode` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:101` |
| `PairingService.matchContents` | 2 | `PairingService.flatMap(…)`, `PairingService.giveFolders` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:190` |
| `PairingService.flatMap(…)` | 2 | `PairingService.claimsOf`, `PairingService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:195` |
| `UnlistedService.findRewritten` | 2 | `UnlistedService.flatMap(…)`, `UnlistedService.codeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:36` |
| `UnlistedService.codeOf` | 2 | `ContentsService.readCode`, `UnlistedService.readingOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:37` |
| `UnlistedService.isSameCode` | 2 | `ContentsService.isSame`, `UnlistedService.readingOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:101` |
| `UnlistedService.readingOf` | 2 | `UnlistedService.flatMap(…)`, `ContentsService.sideOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:118` |
| `ClassificationService.isHeld` | 2 | `ClassificationService.find(…)`, `ClassificationService.find(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:63` |
| `ClassificationService.flatMap(…)` | 2 | `ClassificationService.map(…)`, `ClassificationService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:147` |
| `ClassificationService.sort` | 2 | `ClassificationService.map(…)`, `ClassificationService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:175` |
| `ProjectMetricsService.load` | 2 | `ConfigurationService.loadConfiguration`, `SourceScopeService.narrow` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:123` |
| `ProjectMetricsService.sidesOf` | 2 | `ProjectMetricsService.ignoreFilesOf`, `ProjectMetricsService.sideOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:244` |
| `ChangesService.attribute` | 2 | `ProjectsService.list`, `ChangesService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:121` |
| `CommentsService.measure` | 2 | `CommentsService.flatMap(…)`, `CommentsService.groupIntoBlocks` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:128` |
| `CommentsService.measureText` | 2 | `CommentsService.map(…)`, `CommentsService.declaredLimits` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:147` |
| `CssCommentsService.walkComments(…)` | 2 | `CssCommentsService.toBody`, `CssCommentsService.toOwnLine` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:59` |
| `BlockCommentsService.readBlocks` | 2 | `BlockCommentsService.map(…)`, `BlockCommentsService.findBlockComments` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:62` |
| `BlockCommentsService.map(…)` | 2 | `BlockCommentsService.lineOf`, `BlockCommentsService.isOwnLine` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:63` |
| `BlockCommentsService.map(…)` | 2 | `BlockCommentsService.lineOf`, `BlockCommentsService.isOwnLine` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:77` |
| `YamlCommentsService.collectComments` | 2 | `YamlCommentsService.isCommentToken`, `YamlCommentsService.toToken` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:32` |
| `LanguageCommentsService.measureLanguage` | 2 | `LanguageCommentsService.readFile`, `CommentsService.measure` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:56` |
| `LanguageCommentsService.measureOneLanguage` | 2 | `LanguageCommentsService.measurePython`, `LanguageCommentsService.measureLanguage` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:84` |
| `DiscoveryService.readAncestorScopes` | 2 | `DiscoveryService.flatMap(…)`, `IgnoreRulesService.isIgnored` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:138` |
| `DiscoveryService.discoverFiles` | 2 | `DiscoveryService.categorize`, `DiscoveryService.listDiscoveredFiles` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:307` |
| `MarkdownService.countNode` | 2 | `MarkdownService.countHeading`, `MarkdownService.countListItem` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:51` |
| `MarkdownService.analyze` | 2 | `SourceFilesService.readEach`, `MarkdownService.analyzeContents` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:87` |
| `PythonService.analyzeContents` | 2 | `PythonService.map(…)`, `PythonService.analyze` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:164` |
| `SqlService.stripComments` | 2 | `SqlService.replaceAll(…)`, `SqlService.replaceAll(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/sql/sql.service.ts:43` |
| `TomlService.read` | 2 | `TomlService.countLine`, `TomlService.isInsideMultilineString` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/toml/toml.service.ts:94` |
| `DeclarationCommentsService.measure` | 2 | `DeclarationCommentsService.prepare`, `CommentsService.measureText` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/declaration-comments.service.ts:134` |
| `TypescriptService.countSymbols` | 2 | `TypescriptService.getSymbolModifiers`, `TypescriptService.every(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:156` |
| `TypescriptService.handleClass` | 2 | `TypescriptService.hasExportKeyword`, `TypescriptService.hasTypeParameters` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:265` |
| `TypescriptService.handleInterface` | 2 | `TypescriptService.hasExportKeyword`, `TypescriptService.hasTypeParameters` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:312` |
| `TypescriptService.handleTypeAlias` | 2 | `TypescriptService.hasExportKeyword`, `TypescriptService.hasTypeParameters` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:335` |
| `YamlService.countDocument` | 2 | `YamlService.countComments`, `YamlService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:81` |
| `YamlService.countNode` | 2 | `YamlService.countComments`, `YamlService.countCollection` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:88` |
| `TreeService.filter(…)` | 2 | `TreeService.isExcluded`, `TreeService.isExempt` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:74` |
| `CustomizationService.buildCommentResult` | 2 | `CustomizationService.filter(…)`, `CustomizationService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:37` |
| `InputsService.canDescend` | 2 | `InputsService.isHidden`, `InputsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:46` |
| `InputsService.some(…)` | 2 | `InputsService.leadsToBase`, `InputsService.sitsInsideBase` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:52` |
| `InputsService.isMatched` | 2 | `InputsService.some(…)`, `InputsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:110` |
| `LimitsService.findCandidates` | 2 | `LimitsService.bind`, `LimitsService.findDefaultCandidate` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:80` |
| `LimitsService.evaluate` | 2 | `LimitsService.resolve`, `LimitsService.describeFailure` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:177` |
| `MetricIndexService.buildTargetIndex` | 2 | `MetricIndexService.addMetric`, `MetricIndexService.indexLanguage` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:57` |
| `MetricIndexService.indexCounters` | 2 | `MetricIndexService.addMetric`, `MetricIndexService.isCounterGroup` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:97` |
| `MetricIndexService.indexLanguage` | 2 | `MetricIndexService.indexCounters`, `MetricIndexService.addMetric` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:117` |
| `MetricIndexService.index` | 2 | `MetricIndexService.describeDuplicate`, `MetricIndexService.buildTargetIndex` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:145` |
| `SizeService.measureFile` | 2 | `SizeService.compress`, `UnreadableTargetFileError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/size/size.service.ts:52` |
| `MeasureService.combineFailures` | 2 | `MeasureService.map(…)`, `MeasureService.readLimitFailures` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:164` |
| `ConfigurationListingService.describeConfigurations` | 2 | `ConfigurationListingService.findConfigurationFiles`, `ConfigurationListingService.describeConfiguration` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:100` |
| `ReportService.build` | 2 | `ReportService.indexLimits`, `ReportService.buildMetrics` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:108` |
| `RunService.readConfiguration` | 2 | `ConfigurationService.requireConfigurationPath`, `ConfigurationService.loadConfiguration` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:248` |
| `MissingComparedProjectError.constructor` | 1 | `describeMarker` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.constants.ts:29` |
| `NothingComparedError.constructor` | 1 | `describeMarker` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.constants.ts:39` |
| `BranchMeasurementService.matchOutcomes` | 1 | `BranchMeasurementService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/branch-measurement/branch-measurement.service.ts:39` |
| `BranchMeasurementService.outputSchema` | 1 | `sideOutputSchema` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/branch-measurement/branch-measurement.service.ts:95` |
| `BundleSizesService.bytesOf` | 1 | `BundleSizesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:44` |
| `BundleSizesService.flatMap(…)` | 1 | `BundleSizesService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:48` |
| `BundleSizesService.filter(…)` | 1 | `BundleSizesService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:50` |
| `BundleSizesService.explainBaseline` | 1 | `BundleSizesService.explainUnknown` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:60` |
| `BundleSizesService.map(…)` | 1 | `BundleSizesService.weighProject` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:203` |
| `ProjectsService.listMoves` | 1 | `ProjectMovesService.pairProjects` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:34` |
| `ProjectsService.listSides` | 1 | `ProjectsService.list` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:44` |
| `ProjectsService.anonymous` | 1 | `ProjectsService.locate` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:81` |
| `ProjectsService.toSorted(…)` | 1 | `ProjectsService.depth` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:148` |
| `ProjectsService.nameRoot` | 1 | `ProjectMovesService.readName` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:152` |
| `ProjectsService.map(…)` | 1 | `ProjectMovesService.findFolderBefore` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:161` |
| `DestinationsService.findConfiguredOutput` | 1 | `DestinationsService.find(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:41` |
| `DestinationsService.resolveJson` | 1 | `DestinationsService.findConfiguredOutput` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:52` |
| `DestinationsService.resolveConsoleMarkdown` | 1 | `DestinationsService.resolveMarkdown` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:186` |
| `DestinationsService.selectScope` | 1 | `DestinationsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:213` |
| `ReportLocationsService.weighsOutput` | 1 | `ReportLocationsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/modules/report-locations/report-locations.service.ts:39` |
| `ReportLocationsService.fail` | 1 | `ReportLocationsService.relative` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/modules/report-locations/report-locations.service.ts:72` |
| `ProjectReportsService.flatMap(…)` | 1 | `ConfigurationSourcesService.list` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/modules/project-reports/project-reports.service.ts:65` |
| `ProjectReportsService.readConfigurationName` | 1 | `ConfigurationService.loadConfiguration` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/modules/project-reports/project-reports.service.ts:141` |
| `ProjectReportsService.map(…)` | 1 | `ReportLocationsService.locate` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/modules/project-reports/project-reports.service.ts:199` |
| `HclSyntaxService.refuseUnfinishedStatement` | 1 | `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:207` |
| `HclSyntaxService.startAttribute` | 1 | `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:216` |
| `HclSyntaxService.tokenize` | 1 | `HclSyntaxService.readToken` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:235` |
| `HclSyntaxService.trackBracket` | 1 | `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:254` |
| `SyntaxService.isSyntaxNode` | 1 | `SyntaxService.isEsqueryNode` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:68` |
| `SyntaxService.parseHcl` | 1 | `HclSyntaxService.parse` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:148` |
| `NamesService.nameFromSource` | 1 | `NamesService.identifierOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:71` |
| `NamesService.filter(…)` | 1 | `SyntaxService.readValue` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:108` |
| `ItemsService.ancestorsOf` | 1 | `ItemsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:45` |
| `ItemsService.findFolderItems` | 1 | `ItemsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:77` |
| `ItemsService.some(…)` | 1 | `ItemsService.isCounted` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:99` |
| `ItemsService.isClosed` | 1 | `ItemsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:125` |
| `ItemsService.some(…)` | 1 | `ItemsService.matchesAny` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:129` |
| `ItemsService.find(…)` | 1 | `ItemsService.isClosed` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:139` |
| `ItemsService.filter(…)` | 1 | `ItemsService.needsTree` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:148` |
| `ItemsService.projectOf` | 1 | `ProjectsService.locate` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:187` |
| `ItemsService.reaches` | 1 | `ItemsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:194` |
| `ItemsService.flatMap(…)` | 1 | `ItemsService.ancestorsOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:272` |
| `ItemsService.isCounted` | 1 | `ItemsService.matchesAny` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:299` |
| `ItemsService.matchesAny` | 1 | `ItemsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:308` |
| `ContentsService.importedNames` | 1 | `ContentsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:36` |
| `ContentsService.withoutSpans` | 1 | `ContentsService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:61` |
| `ContentsService.isSame` | 1 | `ContentsService.readCode` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:78` |
| `LinesService.trimLines` | 1 | `LinesService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:46` |
| `LinesService.compare(…)` | 1 | `LinesService.weighContent` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:67` |
| `OwnershipService.filter(…)` | 1 | `OwnershipService.holdsPath` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:34` |
| `OwnershipService.map(…)` | 1 | `OwnershipService.depthOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:44` |
| `OwnershipService.filter(…)` | 1 | `OwnershipService.depthOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:53` |
| `OwnershipService.holdsPath` | 1 | `OwnershipService.pathPrefixOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:57` |
| `DecisionsService.bothSidesOf` | 1 | `ContentsService.sideOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:38` |
| `DecisionsService.isDeclarationEdited` | 1 | `ContentsService.readDeclaration` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:162` |
| `DecisionsService.listedChange` | 1 | `DecisionsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:239` |
| `PairingService.areAlike` | 1 | `LinesService.areAlike` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:42` |
| `PairingService.filter(…)` | 1 | `PairingService.weighed` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:65` |
| `PairingService.flatMap(…)` | 1 | `PairingService.weighed` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:66` |
| `PairingService.matchBy` | 1 | `PairingService.groupBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:166` |
| `PairingService.place` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:216` |
| `PairingService.renamed` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:218` |
| `PairingService.named` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:220` |
| `PairingService.after` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:237` |
| `PairingService.accepts` | 1 | `PairingService.areAlike` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:246` |
| `PairingService.matchIdentical` | 1 | `PairingService.matchBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:259` |
| `PairingService.after` | 1 | `PairingService.key` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:267` |
| `PairingService.before` | 1 | `PairingService.key` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:268` |
| `PairingService.matchName` | 1 | `PairingService.matchBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:273` |
| `PairingService.named` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:274` |
| `PairingService.accepts` | 1 | `PairingService.areAlike` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:284` |
| `PairingService.matchPath` | 1 | `PairingService.matchBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:294` |
| `PairingService.accepts` | 1 | `PairingService.areAlike` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:296` |
| `PairingService.matchPlace` | 1 | `PairingService.matchBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:305` |
| `PairingService.after` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:306` |
| `PairingService.before` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:308` |
| `PairingService.after` | 1 | `PairingService.after` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:313` |
| `PairingService.before` | 1 | `PairingService.before` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:314` |
| `PairingService.code` | 1 | `PairingService.codeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:386` |
| `PairingService.weighs` | 1 | `PairingService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:394` |
| `PairingService.some(…)` | 1 | `ItemsService.isCounted` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:396` |
| `UnlistedService.flatMap(…)` | 1 | `UnlistedService.codeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:44` |
| `UnlistedService.isAccounted` | 1 | `OwnershipService.sitsInside` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:64` |
| `UnlistedService.isIgnored` | 1 | `UnlistedService.every(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:90` |
| `UnlistedService.every(…)` | 1 | `ItemsService.matchesAny` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:95` |
| `UnlistedService.isSkipped` | 1 | `UnlistedService.isIgnored` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:110` |
| `ClassificationService.isRowHeld` | 1 | `ClassificationService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:83` |
| `ClassificationService.toSorted(…)` | 1 | `ClassificationService.pathOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:122` |
| `ClassificationService.filter(…)` | 1 | `ItemsService.needsTree` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:140` |
| `ClassificationService.unreadablePaths` | 1 | `ClassificationService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:220` |
| `ClassificationService.filter(…)` | 1 | `ClassificationService.isHeld` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:277` |
| `ClassificationService.filter(…)` | 1 | `ClassificationService.isHeld` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:281` |
| `SourceScopeService.limitTargetsInput` | 1 | `SourceScopeService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/source-scope/source-scope.service.ts:22` |
| `SourceScopeService.filter(…)` | 1 | `SourceScopeService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/source-scope/source-scope.service.ts:54` |
| `SourceScopeService.some(…)` | 1 | `SourceScopeService.limitTargetsInput` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/source-scope/source-scope.service.ts:55` |
| `ProjectMetricsService.failureOf` | 1 | `ProjectMetricsService.scrub` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:51` |
| `ProjectMetricsService.reportOf` | 1 | `ProjectMetricsService.scrub` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:147` |
| `ProjectMetricsService.scrub` | 1 | `ProjectMetricsService.reduce(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:166` |
| `ProjectMetricsService.reduce(…)` | 1 | `ProjectMetricsService.takeOut` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:177` |
| `ProjectMetricsService.takeOut` | 1 | `ProjectMetricsService.replaceAll(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:281` |
| `ProjectMetricsService.map(…)` | 1 | `ProjectMetricsService.load` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:345` |
| `ProjectMetricsService.map(…)` | 1 | `ProjectMetricsService.sidesOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:351` |
| `ChangesService.filter(…)` | 1 | `ChangesService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:107` |
| `ChangesService.map(…)` | 1 | `ProjectsService.locate` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:129` |
| `ChangesService.unique` | 1 | `ChangesService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:236` |
| `ComparisonService.readBaseline` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/comparison/comparison.service.ts:28` |
| `CommentsService.readProse` | 1 | `CommentsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:77` |
| `CommentsService.readSource` | 1 | `CommentsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:85` |
| `CssCommentsService.read` | 1 | `CssCommentsService.walkComments(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:55` |
| `HashCommentsService.read` | 1 | `HashCommentsService.isShebang` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hash-comments/hash-comments.service.ts:34` |
| `BlockCommentsService.readMatches` | 1 | `BlockCommentsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:76` |
| `BlockCommentsService.flatMap(…)` | 1 | `BlockCommentsService.readMatches` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:102` |
| `BlockCommentsService.filter(…)` | 1 | `BlockCommentsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:104` |
| `HclCommentsService.read` | 1 | `BlockCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hcl-comments/hcl-comments.service.ts:31` |
| `SqlCommentsService.read` | 1 | `BlockCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/sql-comments/sql-comments.service.ts:28` |
| `TypescriptCommentsService.flatMap(…)` | 1 | `TypescriptCommentsService.toToken` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:136` |
| `LanguageCommentsService.readHash` | 1 | `HashCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:97` |
| `LanguageCommentsService.read` | 1 | `CssCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:108` |
| `LanguageCommentsService.read` | 1 | `HclCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:112` |
| `LanguageCommentsService.read` | 1 | `SqlCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:120` |
| `LanguageCommentsService.read` | 1 | `TypescriptCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:125` |
| `LanguageCommentsService.read` | 1 | `YamlCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:130` |
| `LanguageCommentsService.measurePython` | 1 | `LanguageCommentsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:146` |
| `LanguageCommentsService.flatMap(…)` | 1 | `CommentsService.measure` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:159` |
| `LanguageCommentsService.measure` | 1 | `LanguageCommentsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:191` |
| `LanguageCommentsService.flatMap(…)` | 1 | `LanguageCommentsService.measureOneLanguage` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:209` |
| `IgnoreRulesService.isIgnored` | 1 | `IgnoreRulesService.toScopedPath` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/ignore-rules/ignore-rules.service.ts:67` |
| `IgnoreRulesService.readScope` | 1 | `IgnoreRulesService.createScope` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/ignore-rules/ignore-rules.service.ts:94` |
| `DiscoveryService.applyDirectoryIgnoreFile` | 1 | `IgnoreRulesService.readScope` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:56` |
| `DiscoveryService.filterByExtension` | 1 | `DiscoveryService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:72` |
| `DiscoveryService.isExcluded` | 1 | `DiscoveryService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:84` |
| `DiscoveryService.isExhaustivelyExcluded` | 1 | `DiscoveryService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:91` |
| `DiscoveryService.isIgnoredPath` | 1 | `IgnoreRulesService.isIgnored` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:108` |
| `DiscoveryService.filter(…)` | 1 | `DiscoveryService.isExcluded` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:131` |
| `DiscoveryService.flatMap(…)` | 1 | `IgnoreRulesService.readScope` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:153` |
| `DiscoveryService.readExcludeFromScopes` | 1 | `IgnoreRulesService.readScope` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:189` |
| `CssService.analyze` | 1 | `SourceFilesService.readEach` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/css/css.service.ts:69` |
| `CssService.read` | 1 | `CssService.walk(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/css/css.service.ts:74` |
| `CssService.walk(…)` | 1 | `CssService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/css/css.service.ts:80` |
| `JsonService.countArrayNode` | 1 | `JsonService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:92` |
| `JsonService.countPrimitiveNode` | 1 | `JsonService.countPrimitiveValue` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:123` |
| `JsonService.countRecordNode` | 1 | `JsonService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:159` |
| `JsonService.stripJsoncComments` | 1 | `JsonService.consumeJsoncCharacter` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:270` |
| `JsonService.analyze` | 1 | `SourceFilesService.readEach` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:305` |
| `MarkdownService.walk` | 1 | `MarkdownService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:70` |
| `MarkdownService.analyzeContents` | 1 | `MarkdownService.walk` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:105` |
| `PythonService.buildRunError` | 1 | `PythonAnalysisError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:54` |
| `PythonService.execute` | 1 | `PythonService.buildRunError` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:90` |
| `PythonService.readResult` | 1 | `PythonAnalysisError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:107` |
| `PythonService.analyze` | 1 | `PythonService.runScript` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:153` |
| `JupyterService.collectCell` | 1 | `JupyterService.readSource` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/jupyter/jupyter.service.ts:45` |
| `JupyterService.collectParts` | 1 | `SourceFilesService.readEach` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/jupyter/jupyter.service.ts:76` |
| `JupyterService.read` | 1 | `JupyterService.collectCell` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/jupyter/jupyter.service.ts:91` |
| `HclService.analyze` | 1 | `SourceFilesService.readEach` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/hcl/hcl.service.ts:93` |
| `ShellService.countLine` | 1 | `ShellService.countStatements` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/shell/shell.service.ts:38` |
| `ShellService.analyze` | 1 | `SourceFilesService.readEach` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/shell/shell.service.ts:86` |
| `ShellService.read` | 1 | `ShellService.countLine` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/shell/shell.service.ts:91` |
| `SqlService.analyze` | 1 | `SourceFilesService.readEach` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/sql/sql.service.ts:58` |
| `TomlService.countLine` | 1 | `TomlService.countKey` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/toml/toml.service.ts:55` |
| `TomlService.analyze` | 1 | `SourceFilesService.readEach` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/toml/toml.service.ts:89` |
| `TypescriptService.[tsCompiler.SyntaxKind.ArrowFunction]` | 1 | `TypescriptService.handleFunction` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:53` |
| `TypescriptService.[tsCompiler.SyntaxKind.EnumDeclaration]` | 1 | `TypescriptService.handleEnum` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:58` |
| `TypescriptService.[tsCompiler.SyntaxKind.FunctionDeclaration]` | 1 | `TypescriptService.handleFunction` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:60` |
| `TypescriptService.[tsCompiler.SyntaxKind.FunctionExpression]` | 1 | `TypescriptService.handleFunction` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:62` |
| `TypescriptService.[tsCompiler.SyntaxKind.GetAccessor]` | 1 | `TypescriptService.handleMethodOrAccessor` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:64` |
| `TypescriptService.[tsCompiler.SyntaxKind.ImportDeclaration]` | 1 | `TypescriptService.handleImport` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:66` |
| `TypescriptService.[tsCompiler.SyntaxKind.InterfaceDeclaration]` | 1 | `TypescriptService.handleInterface` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:68` |
| `TypescriptService.[tsCompiler.SyntaxKind.MethodDeclaration]` | 1 | `TypescriptService.handleMethodOrAccessor` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:70` |
| `TypescriptService.[tsCompiler.SyntaxKind.SetAccessor]` | 1 | `TypescriptService.handleMethodOrAccessor` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:72` |
| `TypescriptService.[tsCompiler.SyntaxKind.TypeAliasDeclaration]` | 1 | `TypescriptService.handleTypeAlias` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:74` |
| `TypescriptService.[tsCompiler.SyntaxKind.VariableStatement]` | 1 | `TypescriptService.handleVariable` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:76` |
| `TypescriptService.collectDeclarationComments` | 1 | `DeclarationCommentsService.measure` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:114` |
| `TypescriptService.getCountersForFile` | 1 | `TypescriptService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:220` |
| `TypescriptService.filter(…)` | 1 | `TypescriptService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:225` |
| `TypescriptService.handleEnum` | 1 | `TypescriptService.hasExportKeyword` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:272` |
| `TypescriptService.handleMethodOrAccessor` | 1 | `TypescriptService.hasAsyncKeyword` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:322` |
| `TypescriptService.handleVariable` | 1 | `TypescriptService.hasExportKeyword` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:344` |
| `TypescriptService.hasAsyncKeyword` | 1 | `TypescriptService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:356` |
| `TypescriptService.hasExportKeyword` | 1 | `TypescriptService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368` |
| `TypescriptService.scanComments` | 1 | `TypescriptService.countComment` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:392` |
| `TypescriptService.forEachChild(…)` | 1 | `TypescriptService.walkNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:445` |
| `TypescriptService.forEachChild(…)` | 1 | `TypescriptService.walkNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:452` |
| `YamlService.countCollection` | 1 | `YamlService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:39` |
| `YamlService.analyze` | 1 | `SourceFilesService.readEach` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:116` |
| `YamlService.read` | 1 | `YamlService.countDocument` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:121` |
| `TreeService.isExcluded` | 1 | `TreeService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:46` |
| `TreeService.some(…)` | 1 | `TreeService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:49` |
| `TreeService.isExempt` | 1 | `TreeService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:57` |
| `TreeService.map(…)` | 1 | `TreeService.nameDirectory` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:79` |
| `CustomizationService.filter(…)` | 1 | `CustomizationService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:67` |
| `CustomizationService.countMatches` | 1 | `CustomizationService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:102` |
| `CustomizationService.filter(…)` | 1 | `CustomizationService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:103` |
| `CustomizationService.analyze` | 1 | `CustomizationService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:111` |
| `CustomizationService.buildSymbolCounters` | 1 | `CustomizationService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:172` |
| `InputsService.findBoundary` | 1 | `InputsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:63` |
| `InputsService.resolveEntryKind` | 1 | `InputsService.isLinkedFile` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:159` |
| `InputsService.map(…)` | 1 | `InputsService.toIncludeBase` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:260` |
| `LimitsService.bind` | 1 | `UnboundMetricError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:40` |
| `LimitsService.describeTargets` | 1 | `LimitsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:71` |
| `LimitsService.map(…)` | 1 | `LimitsService.describeBinding` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:154` |
| `SizeService.analyze` | 1 | `SizeService.measureFile` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/size/size.service.ts:72` |
| `MeasureService.excludeOutputPaths` | 1 | `MeasureService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:206` |
| `MeasureService.readLimitFailures` | 1 | `MeasureService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:269` |
| `ConfigurationListingService.describeConfiguration` | 1 | `ConfigurationService.loadConfigurationFile` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:42` |
| `ConfigurationListingService.resolveWalkExclusions` | 1 | `ConfigurationService.loadConfigurationFile` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:72` |
| `ReportService.map(…)` | 1 | `ReportService.buildLimit` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:63` |
| `ReportService.indexLimits` | 1 | `ReportService.buildMetricName` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:79` |
| `RunService.enforcedFailures` | 1 | `RunService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:117` |
| `RunService.failsRun` | 1 | `RunService.enforcedFailures` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:131` |
| `RunService.readDestination` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:279` |

</details>
<!-- callidescope:end -->
