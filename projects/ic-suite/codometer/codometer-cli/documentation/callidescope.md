<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codometer/codometer-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 42 |
| Files | 20 |
| Calls traced | 28 |
| Call stacks | 12 |
| Deepest stack | 15 |
| Stacks through recursion | 0 |
| Unfollowable calls | 3 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 15 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `CompareCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 CompareCommand.run(_passedParameters: string[], options: CompareRunOptions): Promise<void> [projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:196]
   ↳ Lists what changed since `--base`. `report` is called here to limit call depth.
  └─> ChangesService.report(args: ReportChangesArguments): Promise<BranchReport> [projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:165]
     ↳ Lists what the branch changed since it left `base`, and measures every touched project on both sides.
    └─> ClassificationService.classify(args: ClassifyArguments): Classification [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:191]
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

**2. `MeasureCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 MeasureCommand.run(directories: string[], options: MeasureCommandOptions): Promise<void> [projects/ic-suite/codometer/codometer-cli/src/modules/measure/measure.command.ts:246]
   ↳ Measure the working directory, or each named directory, and fail on any failed run.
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

**3. `ConfigurationCommand.run`** — depth ≥ 13 · decorated-method

```text
🚀 ConfigurationCommand.run(_passedParameters: string[], options?: ConfigurationRunOptions): Promise<void> [projects/ic-suite/codometer/codometer-cli/src/modules/configuration/configuration.command.ts:90]
   ↳ Lists the configuration beneath the directory to standard output, since the listing is read or piped, not a report.
  └─> RunService.listConfigurations(…): Promise<ConfigurationRun> [projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:327]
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

<details>
<summary>9 more call stacks</summary>

**4. `CompareCommand.parseDirectory`** — depth 5 · decorated-method

```text
🚀 CompareCommand.parseDirectory(value: unknown): string [projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:141]
   ↳ Parse the directory the comparison runs in.
  └─> ConfigurationService.parseDirectoryOption(value: unknown): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:109]
     ↳ Reads a directory option, falling back to the working directory.
    └─> ConfigurationFlagsService.parseDirectoryOption(value: unknown): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:105]
       ↳ Reads a directory option, falling back to the process's working directory as it stands when read.
      └─> ConfigurationFlagsService.parseDefaultedOption(value: unknown, fallback: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:98]
         ↳ Reads an option, returning `fallback` when it was left off. Each command chooses its own fallback.
        └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
           ↳ Reads an option that carries text.
```

**5. `ConfigurationCommand.parseDirectory`** — depth 5 · decorated-method

```text
🚀 ConfigurationCommand.parseDirectory(value: unknown): string [projects/ic-suite/codometer/codometer-cli/src/modules/configuration/configuration.command.ts:58]
   ↳ Parse the directory to look for configuration files beneath.
  └─> ConfigurationService.parseDirectoryOption(value: unknown): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:109]
     ↳ Reads a directory option, falling back to the working directory.
    └─> ConfigurationFlagsService.parseDirectoryOption(value: unknown): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:105]
       ↳ Reads a directory option, falling back to the process's working directory as it stands when read.
      └─> ConfigurationFlagsService.parseDefaultedOption(value: unknown, fallback: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:98]
         ↳ Reads an option, returning `fallback` when it was left off. Each command chooses its own fallback.
        └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
           ↳ Reads an option that carries text.
```

**6. `ConfigurationCommand.parseFormat`** — depth 4 · decorated-method

```text
🚀 ConfigurationCommand.parseFormat(value: unknown): string [projects/ic-suite/codometer/codometer-cli/src/modules/configuration/configuration.command.ts:67]
   ↳ Parse the output format the listing is rendered in.
  └─> ConfigurationService.parseDefaultedOption(value: unknown, fallback: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:104]
     ↳ Reads an option that carries a default when it was left off.
    └─> ConfigurationFlagsService.parseDefaultedOption(value: unknown, fallback: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:98]
       ↳ Reads an option, returning `fallback` when it was left off. Each command chooses its own fallback.
      └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
         ↳ Reads an option that carries text.
```

**7. `CompareCommand.parseBaseline`** — depth 3 · decorated-method

```text
🚀 CompareCommand.parseBaseline(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:114]
   ↳ Parse the baseline directory holding a snapshot of the reports.
  └─> ConfigurationService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:114]
     ↳ Reads an option that carries text, or nothing at all.
    └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
       ↳ Reads an option that carries text.
```

**8. `CompareCommand.parseBaselineUrl`** — depth 3 · decorated-method

```text
🚀 CompareCommand.parseBaselineUrl(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:123]
   ↳ Parse the run URL the baseline came from, linked from the summary.
  └─> ConfigurationService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:114]
     ↳ Reads an option that carries text, or nothing at all.
    └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
       ↳ Reads an option that carries text.
```

**9. `CompareCommand.parseMarkdown`** — depth 3 · decorated-method

```text
🚀 CompareCommand.parseMarkdown(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:160]
   ↳ Parse the markdown document the report is spliced into.
  └─> ConfigurationService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:114]
     ↳ Reads an option that carries text, or nothing at all.
    └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
       ↳ Reads an option that carries text.
```

**10. `CompareCommand.parseOutput`** — depth 3 · decorated-method

```text
🚀 CompareCommand.parseOutput(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:178]
   ↳ Parse the file the report is written to on its own.
  └─> ConfigurationService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:114]
     ↳ Reads an option that carries text, or nothing at all.
    └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
       ↳ Reads an option that carries text.
```

**11. `CompareCommand.parsePullRequestUrl`** — depth 3 · decorated-method

```text
🚀 CompareCommand.parsePullRequestUrl(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:187]
   ↳ Parse the pull request whose files the names link to.
  └─> ConfigurationService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:114]
     ↳ Reads an option that carries text, or nothing at all.
    └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
       ↳ Reads an option that carries text.
```

**12. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/ic-suite/codometer/codometer-cli/src/codometer-cli.main.ts:16]
   ↳ Bootstraps the CLI.
  └─> withDefaultCommand(argv: readonly string[]): string[] [projects/ic-suite/codometer/codometer-cli/src/modules/measure/measure.utilities.ts:7]
     ↳ Prefixes `measure` when no command is named, since Commander will not infer one. Bare help flags are left alone.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeasureCommand.run` | 7 | `MeasureCommand.resolveTargets`, `RunService.measureDirectory`, `MeasureCommand.scopeConfiguration`, `MeasureCommand.logStart`, `MeasureCommand.logFindings`, `MeasureCommand.failDirectory`, `MeasureCommand.printVerdicts` | `projects/ic-suite/codometer/codometer-cli/src/modules/measure/measure.command.ts:246` |
| `CompareCommand.readComparison` | 3 | `ConfigurationService.parseOptionalOption`, `CompareCommand.refuseCharacterLimit`, `ConfigurationService.parseDirectoryOption` | `projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:46` |
| `CompareCommand.run` | 3 | `ChangesService.report`, `CompareCommand.readComparison`, `RunService.emitChanges` | `projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:196` |

<details>
<summary>11 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeasureCommand.resolveTargets` | 2 | `MeasureCommand.map(…)`, `MeasureCommand.resolveWorkingDirectory` | `projects/ic-suite/codometer/codometer-cli/src/modules/measure/measure.command.ts:139` |
| `main` | 2 | `withDefaultCommand`, `createCommandFactoryOptions` | `projects/ic-suite/codometer/codometer-cli/src/codometer-cli.main.ts:16` |
| `CompareCommand.parseBaseline` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:114` |
| `CompareCommand.parseBaselineUrl` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:123` |
| `CompareCommand.parseDirectory` | 1 | `ConfigurationService.parseDirectoryOption` | `projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:141` |
| `CompareCommand.parseMarkdown` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:160` |
| `CompareCommand.parseOutput` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:178` |
| `CompareCommand.parsePullRequestUrl` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codometer/codometer-cli/src/modules/compare/compare.command.ts:187` |
| `ConfigurationCommand.parseDirectory` | 1 | `ConfigurationService.parseDirectoryOption` | `projects/ic-suite/codometer/codometer-cli/src/modules/configuration/configuration.command.ts:58` |
| `ConfigurationCommand.parseFormat` | 1 | `ConfigurationService.parseDefaultedOption` | `projects/ic-suite/codometer/codometer-cli/src/modules/configuration/configuration.command.ts:67` |
| `ConfigurationCommand.run` | 1 | `RunService.listConfigurations` | `projects/ic-suite/codometer/codometer-cli/src/modules/configuration/configuration.command.ts:90` |

</details>
<!-- callidescope:end -->
