<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 96 |
| Files | 29 |
| Calls traced | 108 |
| Call stacks | 51 |
| Deepest stack | 15 |
| Stacks through recursion | 0 |
| Unfollowable calls | 6 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 15 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `BreadthCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 BreadthCommand.run(_passedParameters: string[], options: AddressCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:229]
   ↳ Prints each callable's direct callers and callees.
  └─> BreadthCommand.printBreadth(options: AddressCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:46]
     ↳ Resolves the addresses and prints their direct callers and callees.
    └─> AddressLookupService.locate(…): Promise<LocateResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:215]
       ↳ Loads the configuration and traces the workspace, matching nothing yet.
      └─> CallidescopeService.locate(args: MeasureArguments): Promise<LocateOutcome> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:395]
         ↳ Collects and assembles the graph without the full analysis, for `depth` and `breadth`.
        └─> GraphService.assembleCallables(args: AssembleCallableGraphArguments): AssembledCallableGraph [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/graph.service.ts:40]
           ↳ Builds the callable graph and everything derived from it.
          └─> EdgesService.build(args: BuildEdgesArguments): EdgeCollection [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:264]
             ↳ Builds every edge in the graph, and records the calls it could not.
            └─> EdgesService.buildSiteEdges(…): { edges: CallEdge[]; unresolved: UnresolvedCall[]; } [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:55]
               ↳ Turns one call site into the edges and non-resolutions it produced.
              └─> EdgesService.resolveSite(…): ResolvedCallSite | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:241]
                 ↳ Resolves one call site, choosing the right strategy for its shape.
                └─> SymbolResolutionService.resolve(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:256]
                   ↳ Resolves a call expression to every declaration it can reach.
                  └─> SymbolResolutionService.resolveSymbol(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:154]
                     ↳ Resolves an already-identified callee symbol to its declarations.
                    └─> SymbolResolutionService.resolveThroughHierarchy(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:205]
                       ↳ Expands an interface or abstract member to its implementations.
                      └─> ClassesService.resolveImplementations(args: ResolveImplementationsArguments): ImplementationLookup [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:228]
                         ↳ Finds the concrete declarations an interface member resolves to, among the classes of the calling program.
                        └─> ClassesService.indexProgram(projectProgram: ProjectProgram, checker: ts.TypeChecker): ProgramClassIndex [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:134]
                           ↳ Indexes the classes one program holds, each file once.
                          └─> ExternalService.isExternal(sourceFile: ts.SourceFile): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/modules/external/external.service.ts:59]
                             ↳ True when a declaration's file is not part of the traced code.
                            └─> ExternalService.computeVerdict(sourceFile: ts.SourceFile): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/modules/external/external.service.ts:31]
                               ↳ Works out whether a file is outside the traced set.
```

**2. `DepthCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 DepthCommand.run(_passedParameters: string[], options: AddressCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:229]
   ↳ Prints every path above and below each address.
  └─> DepthCommand.printDepth(options: AddressCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:46]
     ↳ Traces every path above and below each resolved address, and prints them.
    └─> AddressLookupService.locate(…): Promise<LocateResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:215]
       ↳ Loads the configuration and traces the workspace, matching nothing yet.
      └─> CallidescopeService.locate(args: MeasureArguments): Promise<LocateOutcome> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:395]
         ↳ Collects and assembles the graph without the full analysis, for `depth` and `breadth`.
        └─> GraphService.assembleCallables(args: AssembleCallableGraphArguments): AssembledCallableGraph [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/graph.service.ts:40]
           ↳ Builds the callable graph and everything derived from it.
          └─> EdgesService.build(args: BuildEdgesArguments): EdgeCollection [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:264]
             ↳ Builds every edge in the graph, and records the calls it could not.
            └─> EdgesService.buildSiteEdges(…): { edges: CallEdge[]; unresolved: UnresolvedCall[]; } [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:55]
               ↳ Turns one call site into the edges and non-resolutions it produced.
              └─> EdgesService.resolveSite(…): ResolvedCallSite | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:241]
                 ↳ Resolves one call site, choosing the right strategy for its shape.
                └─> SymbolResolutionService.resolve(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:256]
                   ↳ Resolves a call expression to every declaration it can reach.
                  └─> SymbolResolutionService.resolveSymbol(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:154]
                     ↳ Resolves an already-identified callee symbol to its declarations.
                    └─> SymbolResolutionService.resolveThroughHierarchy(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:205]
                       ↳ Expands an interface or abstract member to its implementations.
                      └─> ClassesService.resolveImplementations(args: ResolveImplementationsArguments): ImplementationLookup [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:228]
                         ↳ Finds the concrete declarations an interface member resolves to, among the classes of the calling program.
                        └─> ClassesService.indexProgram(projectProgram: ProjectProgram, checker: ts.TypeChecker): ProgramClassIndex [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:134]
                           ↳ Indexes the classes one program holds, each file once.
                          └─> ExternalService.isExternal(sourceFile: ts.SourceFile): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/modules/external/external.service.ts:59]
                             ↳ True when a declaration's file is not part of the traced code.
                            └─> ExternalService.computeVerdict(sourceFile: ts.SourceFile): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/modules/external/external.service.ts:31]
                               ↳ Works out whether a file is outside the traced set.
```

**3. `MeasureCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 MeasureCommand.run(passedParameters: string[], options: CallidescopeCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:401]
   ↳ Traces, reports, and sets the exit code; a refusal is logged under its headline.
  └─> MeasureCommand.deliver(args: TracedRunArguments): void [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:59]
     ↳ Prints the report, then syncs every destination and weighs what the run found.
    └─> RunService.sync(args: TracedRunArguments): readonly string[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:275]
       ↳ Brings every destination up to date, or compares it, and returns the stale ones.
      └─> WriteDestinationsService.syncDestinations(args: SyncDestinationsArguments): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:110]
         ↳ Writes every configured destination, returning the stale ones.
        └─> WriteDestinationsService.syncProjectDestinations(args: SyncDestinationsArguments): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:42]
           ↳ Writes the destinations each project declared for itself, returning the stale ones.
          └─> WriteDestinationsService.syncProjectSections(args: SyncProjectSectionsArguments): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/write-destinations/write-destinations.service.ts:69]
             ↳ Writes one project's declared destinations, returning the stale ones.
            └─> MarkdownReportService.renderProjectSection(args: RenderProjectSectionArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:299]
               ↳ Renders one project's section, for splicing into its own README.
              └─> MarkdownReportService.renderStacks(args: RenderStacksArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:388]
                 ↳ Renders every stack, drawn as a diagram when asked, otherwise the first few openly and the rest behind a disclosure, so…
                └─> MarkdownReportService.map(…)(stack: CallStack, index: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:397]
                  └─> MarkdownReportService.renderStack(args: { index: number; stack: CallStack; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:196]
                     ↳ Renders one stack: a labelled heading line and its tree in a fence.
                    └─> ReportService.renderStackTree(stack: { frames: readonly StackFrame[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:121]
                       ↳ Renders every frame of a stack, entry point first, from anything holding a frame list, not only a full `CallStack`.
                      └─> ReportService.map(…)(frame: StackFrame, depth: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:123]
                        └─> ReportService.renderFrame(args: { depth: number; frame: StackFrame; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:44]
                           ↳ Renders one frame at its indentation, with whatever it says about itself.
                          └─> ReportService.shortenSummary(summary: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:84]
                             ↳ Shortens a summary to fit an indented frame, keeping the opening sentence whole, or cutting on a word and marking it.
                            └─> ReportService.readFirstSentence(summary: string): string | undefined [projects/ic-suite/callidescope/callidescope-output/src/modules/report/report.service.ts:37]
                               ↳ Reads a summary's opening sentence, when it has more than one.
```

<details>
<summary>48 more call stacks</summary>

**4. `CompareCommand.run`** — depth ≥ 14 · decorated-method

```text
🚀 CompareCommand.run(passedParameters: string[], options: CompareCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/compare/compare.command.ts:125]
   ↳ Compares the two refs, then prints the report or writes it.
  └─> ComparisonReportService.render(args: RenderComparisonArguments): string | undefined [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:453]
     ↳ A comparison as markdown, never longer than asked: empty when nothing changed, and `undefined` when a limit leaves no…
    └─> ComparisonReportService.countFitting(…): number [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:55]
       ↳ The most items that fit, by bisection: more items rarely shorten a report, until all drop the note.
      └─> ComparisonReportService.renderKept(…): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:266]
         ↳ Every section of a report showing the first `kept` items.
        └─> ComparisonReportService.renderProjects(shown: readonly ComparisonItem[]): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:305]
           ↳ A section for each project with rows or stacks to show.
          └─> ComparisonReportService.flatMap(…)(this: undefined, name: string): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:312]
            └─> ComparisonReportService.renderProject(projectName: string, items: readonly ComparisonItem[]): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:290]
               ↳ One project's tables and stacks.
              └─> ComparisonReportService.renderTables(items: readonly ComparisonItem[]): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:388]
                 ↳ One project's two tables, its rows named apart.
                └─> ComparisonReportService.renderUpdateTable(…): string[] [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:424]
                   ↳ The table of callables whose depth or breadth moved.
                  └─> ComparisonReportService.map(…)(update: CallStackUpdate): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:431]
                    └─> ComparisonReportService.describeAffected(update: CallStackUpdate, label: (address: string) => string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:77]
                       ↳ Why a row names the entry points it does, or none.
                      └─> ComparisonReportService.renderEntryPoints(entryPoints: readonly string[], itself: boolean): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:225]
                         ↳ The entry points a cause moved, itself first, a long list folded.
                        └─> ComparisonReportService.labelNames(addresses: readonly string[]): (address: string) => string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/comparison-report.service.ts:120]
                           ↳ Names each address by its callable, adding the file where two would match.
                          └─> ComparisonItemsService.shortenAddress(address: string): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/comparison-report/modules/comparison-items/comparison-items.service.ts:415]
                             ↳ The `Type.member` of an address.
```

**5. `LimitsCommand.run`** — depth ≥ 9 · decorated-method

```text
🚀 LimitsCommand.run(_passedParameters: string[], options: LimitsCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/limits.command.ts:79]
   ↳ Prints every project's resolved limits to standard output, since nothing downstream reads it as a file.
  └─> LimitsService.list(args: ListLimitsArguments): Promise<ListResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:121]
     ↳ Resolves every project's limits, workspace default first.
    └─> ConfigurationService.loadProjectConfigurations(…): Promise<LoadedProjectConfiguration[]> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:70]
       ↳ Loads and validates every traced project's own configuration file.
      └─> ProjectConfigurationService.loadProjectConfigurations(…): Promise<LoadedProjectConfiguration[]> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:335]
         ↳ Loads each traced project's own file, which must exist and be complete. The run's own file is skipped.
        └─> ProjectConfigurationService.loadProjectConfiguration(…): Promise<LoadedProjectConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:282]
           ↳ Reads one project's configuration file.
          └─> ConfigurationService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:63]
             ↳ Loads a configuration, and says what the file itself declared and which file answered.
            └─> ConfigurationFileService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:213]
               ↳ Loads a configuration, returning the authored object and the file it came from.
              └─> ConfigurationFileService.resolveConfigurationPath(configurationPath: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:102]
                 ↳ Resolves a configuration path against the working directory, and nothing else.
                └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:77]
```

**6. `BreadthCommand.parseAddresses`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseAddresses(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:116]
   ↳ Parses `--addresses`, a comma-separated list of callable addresses.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**7. `BreadthCommand.parseConfig`** — depth ≥ 4 · decorated-method

```text
🚀 BreadthCommand.parseConfig(value: string | undefined): string [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:126]
   ↳ Parses `--config`, which every command that loads a configuration requires.
  └─> ConfigurationService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:128]
     ↳ Reads the configuration path, refusing an absent or blank one by surface.
    └─> InputService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:178]
       ↳ Trims the configuration path, refusing an absent or blank one, and names the surface it came from.
      └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
         ↳ Trims an optional string option, treating blank as absent.
```

**8. `BreadthCommand.parseDirectories`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseDirectories(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:140]
   ↳ Parses `--directories`, a comma-separated list of project directories.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**9. `BreadthCommand.parseEntryPointAddresses`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseEntryPointAddresses(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:149]
   ↳ Parses `--entry-point-addresses`, overriding `entryPoints.addresses`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**10. `BreadthCommand.parseEntryPointDecorators`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseEntryPointDecorators(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:158]
   ↳ Parses `--entry-point-decorators`, overriding `entryPoints.decorators`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**11. `BreadthCommand.parseExclude`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseExclude(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:167]
   ↳ Parses `--exclude`, overriding `exclude`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**12. `BreadthCommand.parseExcludeCallees`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseExcludeCallees(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:176]
   ↳ Parses `--exclude-callees`, overriding `excludeCallees`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**13. `CompareCommand.parseConfig`** — depth ≥ 4 · decorated-method

```text
🚀 CompareCommand.parseConfig(value: string | undefined): string [projects/ic-suite/callidescope/callidescope-cli/src/modules/compare/compare.command.ts:75]
   ↳ Parses `--config`, which every command that loads a configuration requires.
  └─> ConfigurationService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:128]
     ↳ Reads the configuration path, refusing an absent or blank one by surface.
    └─> InputService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:178]
       ↳ Trims the configuration path, refusing an absent or blank one, and names the surface it came from.
      └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
         ↳ Trims an optional string option, treating blank as absent.
```

**14. `CompareCommand.parseDirectories`** — depth 4 · decorated-method

```text
🚀 CompareCommand.parseDirectories(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/compare/compare.command.ts:89]
   ↳ Parses `--directories`, a comma-separated list of project directories.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**15. `DepthCommand.parseAddresses`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseAddresses(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:116]
   ↳ Parses `--addresses`, a comma-separated list of callable addresses.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**16. `DepthCommand.parseConfig`** — depth ≥ 4 · decorated-method

```text
🚀 DepthCommand.parseConfig(value: string | undefined): string [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:126]
   ↳ Parses `--config`, which every command that loads a configuration requires.
  └─> ConfigurationService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:128]
     ↳ Reads the configuration path, refusing an absent or blank one by surface.
    └─> InputService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:178]
       ↳ Trims the configuration path, refusing an absent or blank one, and names the surface it came from.
      └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
         ↳ Trims an optional string option, treating blank as absent.
```

**17. `DepthCommand.parseDirectories`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseDirectories(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:140]
   ↳ Parses `--directories`, a comma-separated list of project directories.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**18. `DepthCommand.parseEntryPointAddresses`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseEntryPointAddresses(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:149]
   ↳ Parses `--entry-point-addresses`, overriding `entryPoints.addresses`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**19. `DepthCommand.parseEntryPointDecorators`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseEntryPointDecorators(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:158]
   ↳ Parses `--entry-point-decorators`, overriding `entryPoints.decorators`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**20. `DepthCommand.parseExclude`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseExclude(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:167]
   ↳ Parses `--exclude`, overriding `exclude`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**21. `DepthCommand.parseExcludeCallees`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseExcludeCallees(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:176]
   ↳ Parses `--exclude-callees`, overriding `excludeCallees`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**22. `LimitsCommand.parseConfig`** — depth ≥ 4 · decorated-method

```text
🚀 LimitsCommand.parseConfig(value: string | undefined): string [projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/limits.command.ts:63]
   ↳ Parses `--config`, which every command that loads a configuration requires.
  └─> ConfigurationService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:128]
     ↳ Reads the configuration path, refusing an absent or blank one by surface.
    └─> InputService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:178]
       ↳ Trims the configuration path, refusing an absent or blank one, and names the surface it came from.
      └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
         ↳ Trims an optional string option, treating blank as absent.
```

**23. `MeasureCommand.parseConfig`** — depth ≥ 4 · decorated-method

```text
🚀 MeasureCommand.parseConfig(value: string | undefined): string [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:194]
   ↳ Parses `--config`, which every command that loads a configuration requires.
  └─> ConfigurationService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:128]
     ↳ Reads the configuration path, refusing an absent or blank one by surface.
    └─> InputService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:178]
       ↳ Trims the configuration path, refusing an absent or blank one, and names the surface it came from.
      └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
         ↳ Trims an optional string option, treating blank as absent.
```

**24. `MeasureCommand.parseDirectories`** — depth 4 · decorated-method

```text
🚀 MeasureCommand.parseDirectories(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:208]
   ↳ Parses `--directories`, a comma-separated list of project directories.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**25. `MeasureCommand.parseEntryPointAddresses`** — depth 4 · decorated-method

```text
🚀 MeasureCommand.parseEntryPointAddresses(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:217]
   ↳ Parses `--entry-point-addresses`, overriding `entryPoints.addresses`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**26. `MeasureCommand.parseEntryPointDecorators`** — depth 4 · decorated-method

```text
🚀 MeasureCommand.parseEntryPointDecorators(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:226]
   ↳ Parses `--entry-point-decorators`, overriding `entryPoints.decorators`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**27. `MeasureCommand.parseExclude`** — depth 4 · decorated-method

```text
🚀 MeasureCommand.parseExclude(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:235]
   ↳ Parses `--exclude`, overriding `exclude`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**28. `MeasureCommand.parseExcludeCallees`** — depth 4 · decorated-method

```text
🚀 MeasureCommand.parseExcludeCallees(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:244]
   ↳ Parses `--exclude-callees`, overriding `excludeCallees`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**29. `BreadthCommand.parseFormat`** — depth 3 · decorated-method

```text
🚀 BreadthCommand.parseFormat(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:187]
   ↳ Parses `--format`, carried through as written: the resolver that knows the formats refuses an unknown one.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**30. `BreadthCommand.parseIncludeExports`** — depth 3 · decorated-method

```text
🚀 BreadthCommand.parseIncludeExports(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:198]
   ↳ Parses `--include-exports`, carried through as written like `--format`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**31. `BreadthCommand.parseIncludeOrphans`** — depth 3 · decorated-method

```text
🚀 BreadthCommand.parseIncludeOrphans(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:208]
   ↳ Parses `--include-orphans`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**32. `BreadthCommand.parseIncludeTests`** — depth 3 · decorated-method

```text
🚀 BreadthCommand.parseIncludeTests(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:217]
   ↳ Parses `--include-tests`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**33. `CompareCommand.parseOutput`** — depth 3 · decorated-method

```text
🚀 CompareCommand.parseOutput(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/compare/compare.command.ts:116]
   ↳ Parses the file the report is written to.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**34. `DepthCommand.parseFormat`** — depth 3 · decorated-method

```text
🚀 DepthCommand.parseFormat(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:187]
   ↳ Parses `--format`, carried through as written: the resolver that knows the formats refuses an unknown one.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**35. `DepthCommand.parseIncludeExports`** — depth 3 · decorated-method

```text
🚀 DepthCommand.parseIncludeExports(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:198]
   ↳ Parses `--include-exports`, carried through as written like `--format`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**36. `DepthCommand.parseIncludeOrphans`** — depth 3 · decorated-method

```text
🚀 DepthCommand.parseIncludeOrphans(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:208]
   ↳ Parses `--include-orphans`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**37. `DepthCommand.parseIncludeTests`** — depth 3 · decorated-method

```text
🚀 DepthCommand.parseIncludeTests(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:217]
   ↳ Parses `--include-tests`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**38. `MeasureCommand.parseFormat`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseFormat(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:255]
   ↳ Parses `--format`, which decides what the run prints.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**39. `MeasureCommand.parseIncludeExports`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseIncludeExports(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:266]
   ↳ Parses `--include-exports`, carried through as written like `--format`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**40. `MeasureCommand.parseIncludeOrphans`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseIncludeOrphans(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:276]
   ↳ Parses `--include-orphans`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**41. `MeasureCommand.parseIncludeTests`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseIncludeTests(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:285]
   ↳ Parses `--include-tests`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**42. `MeasureCommand.parseJson`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseJson(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:294]
   ↳ Parses `--json`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**43. `MeasureCommand.parseMarkdown`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseMarkdown(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:304]
   ↳ Parses `--markdown`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**44. `MeasureCommand.parseMaximumCallableBreadth`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseMaximumCallableBreadth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:317]
   ↳ Parses `--maximum-callable-breadth`, overriding `limits.maximumCallableBreadth`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**45. `MeasureCommand.parseMaximumCallableDepth`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseMaximumCallableDepth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:328]
   ↳ Parses `--maximum-callable-depth`, overriding `limits.maximumCallableDepth`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**46. `MeasureCommand.parseMaximumComponentBreadth`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseMaximumComponentBreadth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:339]
   ↳ Parses `--maximum-component-breadth`, overriding its configured React limit.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**47. `MeasureCommand.parseMaximumComponentDepth`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseMaximumComponentDepth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:350]
   ↳ Parses `--maximum-component-depth`, overriding its configured React limit.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**48. `MeasureCommand.parseMaximumDomBreadth`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseMaximumDomBreadth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:361]
   ↳ Parses `--maximum-dom-breadth`, overriding its configured React limit.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**49. `MeasureCommand.parseMaximumDomDepth`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseMaximumDomDepth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:370]
   ↳ Parses `--maximum-dom-depth`, overriding its configured React limit.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**50. `MeasureCommand.parseMermaid`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseMermaid(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:379]
   ↳ Parses `--mermaid`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**51. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/callidescope-cli.main.ts:14]
   ↳ Bootstraps the CLI. nest-commander's default handler leaves the exit code at zero, so errors are routed to…
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/ic-suite/callidescope/callidescope-cli/src/callidescope-cli.constants.ts:12]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeasureCommand.run` | 8 | `MeasureCommand.rejectCommandLine`, `RunService.prepare`, `MeasureCommand.reportRejection`, `MeasureCommand.logStart`, `CallidescopeService.measure`, `MeasureCommand.logAnalysis`, `MeasureCommand.deliver`, `MeasureCommand.reportRefusal` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:401` |
| `BreadthCommand.printBreadth` | 6 | `ConfigurationService.resolveFormatOption`, `AddressLookupService.locate`, `BreadthCommand.reject`, `readRejectionHeadline`, `BreadthCommand.resolveAddresses`, `AddressLookupService.renderBreadth` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:46` |
| `DepthCommand.printDepth` | 6 | `ConfigurationService.resolveFormatOption`, `AddressLookupService.locate`, `DepthCommand.reject`, `readRejectionHeadline`, `DepthCommand.resolveAddresses`, `AddressLookupService.renderDepth` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:46` |

<details>
<summary>60 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CompareCommand.run` | 5 | `CompareCommand.refuseRequest`, `ComparisonDeliveryService.readDestination`, `BranchComparisonService.compareReferences`, `ComparisonDeliveryService.deliver`, `ComparisonReportService.render` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/compare/compare.command.ts:125` |
| `LimitsCommand.run` | 5 | `LimitsService.list`, `LimitsCommand.reject`, `readRejectionHeadline`, `RenderLimitsService.render`, `readRefusalHeadline` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/limits.command.ts:79` |
| `MeasureCommand.deliver` | 5 | `RunService.render`, `MeasureCommand.reportRejection`, `RunService.sync`, `MeasureCommand.logFinish`, `ReportFindingsService.reportFindings` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:59` |
| `BreadthCommand.run` | 3 | `BreadthCommand.printBreadth`, `readRefusalHeadline`, `BreadthCommand.reject` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:229` |
| `DepthCommand.run` | 3 | `DepthCommand.printDepth`, `readRefusalHeadline`, `DepthCommand.reject` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:229` |
| `RenderLimitsService.renderTable` | 3 | `RenderLimitsService.renderRow`, `RenderLimitsService.map(…)`, `RenderLimitsService.map(…)` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/modules/render-limits/render-limits.service.ts:49` |
| `BreadthCommand.resolveAddresses` | 2 | `ConfigurationService.promptForAutocompleteMultiselect`, `AddressLookupService.listAddresses` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:95` |
| `DepthCommand.resolveAddresses` | 2 | `ConfigurationService.promptForAutocompleteMultiselect`, `AddressLookupService.listAddresses` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:95` |
| `RenderLimitsService.map(…)` | 2 | `RenderLimitsService.renderRow`, `RenderLimitsService.renderProject` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/modules/render-limits/render-limits.service.ts:53` |
| `MeasureCommand.rejectCommandLine` | 2 | `buildArgumentMessage`, `MeasureCommand.reject` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:134` |
| `MeasureCommand.reportRefusal` | 2 | `readRefusalHeadline`, `MeasureCommand.reject` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:160` |
| `MeasureCommand.reportRejection` | 2 | `MeasureCommand.reject`, `readRejectionHeadline` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:171` |
| `readRefusalHeadline` | 1 | `isRefusedProjectConfiguration` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.constants.ts:47` |
| `BreadthCommand.parseAddresses` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:116` |
| `BreadthCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:126` |
| `BreadthCommand.parseDirectories` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:140` |
| `BreadthCommand.parseEntryPointAddresses` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:149` |
| `BreadthCommand.parseEntryPointDecorators` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:158` |
| `BreadthCommand.parseExclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:167` |
| `BreadthCommand.parseExcludeCallees` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:176` |
| `BreadthCommand.parseFormat` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:187` |
| `BreadthCommand.parseIncludeExports` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:198` |
| `BreadthCommand.parseIncludeOrphans` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:208` |
| `BreadthCommand.parseIncludeTests` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:217` |
| `CompareCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/compare/compare.command.ts:75` |
| `CompareCommand.parseDirectories` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/compare/compare.command.ts:89` |
| `CompareCommand.parseOutput` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/compare/compare.command.ts:116` |
| `DepthCommand.parseAddresses` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:116` |
| `DepthCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:126` |
| `DepthCommand.parseDirectories` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:140` |
| `DepthCommand.parseEntryPointAddresses` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:149` |
| `DepthCommand.parseEntryPointDecorators` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:158` |
| `DepthCommand.parseExclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:167` |
| `DepthCommand.parseExcludeCallees` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:176` |
| `DepthCommand.parseFormat` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:187` |
| `DepthCommand.parseIncludeExports` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:198` |
| `DepthCommand.parseIncludeOrphans` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:208` |
| `DepthCommand.parseIncludeTests` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:217` |
| `RenderLimitsService.render` | 1 | `RenderLimitsService.renderTable` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/modules/render-limits/render-limits.service.ts:67` |
| `LimitsCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/limits.command.ts:63` |
| `MeasureCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:194` |
| `MeasureCommand.parseDirectories` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:208` |
| `MeasureCommand.parseEntryPointAddresses` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:217` |
| `MeasureCommand.parseEntryPointDecorators` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:226` |
| `MeasureCommand.parseExclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:235` |
| `MeasureCommand.parseExcludeCallees` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:244` |
| `MeasureCommand.parseFormat` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:255` |
| `MeasureCommand.parseIncludeExports` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:266` |
| `MeasureCommand.parseIncludeOrphans` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:276` |
| `MeasureCommand.parseIncludeTests` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:285` |
| `MeasureCommand.parseJson` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:294` |
| `MeasureCommand.parseMarkdown` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:304` |
| `MeasureCommand.parseMaximumCallableBreadth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:317` |
| `MeasureCommand.parseMaximumCallableDepth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:328` |
| `MeasureCommand.parseMaximumComponentBreadth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:339` |
| `MeasureCommand.parseMaximumComponentDepth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:350` |
| `MeasureCommand.parseMaximumDomBreadth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:361` |
| `MeasureCommand.parseMaximumDomDepth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:370` |
| `MeasureCommand.parseMermaid` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/measure/measure.command.ts:379` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/ic-suite/callidescope/callidescope-cli/src/callidescope-cli.main.ts:14` |

</details>
<!-- callidescope:end -->
