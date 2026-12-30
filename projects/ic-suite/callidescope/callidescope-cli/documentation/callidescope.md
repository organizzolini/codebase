<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 84 |
| Files | 25 |
| Calls traced | 100 |
| Call stacks | 47 |
| Deepest stack | 15 |
| Stacks through recursion | 0 |
| Unfollowable calls | 4 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 15 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `BreadthCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 BreadthCommand.run(_passedParameters: string[], options: AddressCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:230]
   ↳ Prints each callable's direct callers and callees.
  └─> BreadthCommand.printBreadth(options: AddressCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:46]
     ↳ Resolves the addresses and prints their direct callers and callees.
    └─> AddressLookupService.locate(…): Promise<LocateResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:215]
       ↳ Loads the configuration and traces the workspace, matching nothing yet.
      └─> CallidescopeService.locate(args: TraceArguments): Promise<LocateOutcome> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:414]
         ↳ Collects and assembles the graph without the full analysis, for `depth` and `breadth`.
        └─> GraphService.assembleCallables(args: AssembleCallableGraphArguments): AssembledCallableGraph [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/graph.service.ts:40]
           ↳ Builds the callable graph and everything derived from it.
          └─> EdgesService.build(args: BuildEdgesArguments): EdgeCollection [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:240]
             ↳ Builds every edge in the graph, and records the calls it could not.
            └─> EdgesService.buildSiteEdges(…): { edges: CallEdge[]; unresolved: UnresolvedCall[]; } [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:55]
               ↳ Turns one call site into the edges and non-resolutions it produced.
              └─> EdgesService.resolveSite(…): ResolvedCallSite | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:215]
                 ↳ Resolves one call site, choosing the right strategy for its shape.
                └─> SymbolResolutionService.resolve(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:252]
                   ↳ Resolves a call expression to every declaration it can reach.
                  └─> SymbolResolutionService.resolveSymbol(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:153]
                     ↳ Resolves an already-identified callee symbol to its declarations.
                    └─> SymbolResolutionService.resolveThroughHierarchy(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:202]
                       ↳ Expands an interface or abstract member to its implementations.
                      └─> ClassesService.resolveImplementations(…): ImplementationLookup [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:190]
                         ↳ Finds the concrete declarations an interface member resolves to.
                        └─> ClassesService.flatMap(…)(this: undefined, candidate: ts.ClassDeclaration): ts.Declaration[] [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:218]
                          └─> ClassesService.readMemberDeclarations(…): ts.Declaration[] [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:138]
                             ↳ Reads one member's concrete declarations off a candidate class.
                            └─> ClassesService.filter(…)(member: ts.MethodDeclaration | ts.PropertyDeclaration): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:152]
```

**2. `CallidescopeCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 CallidescopeCommand.run(passedParameters: string[], options: CallidescopeCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:392]
   ↳ Traces the workspace, reports, and sets the exit code.
  └─> CallidescopeCommand.deliver(args: TracedRunArguments): void [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:61]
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

**3. `DepthCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 DepthCommand.run(_passedParameters: string[], options: AddressCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:230]
   ↳ Prints every path above and below each address.
  └─> DepthCommand.printDepth(options: AddressCommandOptions): Promise<void> [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:46]
     ↳ Traces every path above and below each resolved address, and prints them.
    └─> AddressLookupService.locate(…): Promise<LocateResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:215]
       ↳ Loads the configuration and traces the workspace, matching nothing yet.
      └─> CallidescopeService.locate(args: TraceArguments): Promise<LocateOutcome> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:414]
         ↳ Collects and assembles the graph without the full analysis, for `depth` and `breadth`.
        └─> GraphService.assembleCallables(args: AssembleCallableGraphArguments): AssembledCallableGraph [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/graph.service.ts:40]
           ↳ Builds the callable graph and everything derived from it.
          └─> EdgesService.build(args: BuildEdgesArguments): EdgeCollection [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:240]
             ↳ Builds every edge in the graph, and records the calls it could not.
            └─> EdgesService.buildSiteEdges(…): { edges: CallEdge[]; unresolved: UnresolvedCall[]; } [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:55]
               ↳ Turns one call site into the edges and non-resolutions it produced.
              └─> EdgesService.resolveSite(…): ResolvedCallSite | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:215]
                 ↳ Resolves one call site, choosing the right strategy for its shape.
                └─> SymbolResolutionService.resolve(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:252]
                   ↳ Resolves a call expression to every declaration it can reach.
                  └─> SymbolResolutionService.resolveSymbol(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:153]
                     ↳ Resolves an already-identified callee symbol to its declarations.
                    └─> SymbolResolutionService.resolveThroughHierarchy(…): ResolvedCallSite [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:202]
                       ↳ Expands an interface or abstract member to its implementations.
                      └─> ClassesService.resolveImplementations(…): ImplementationLookup [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:190]
                         ↳ Finds the concrete declarations an interface member resolves to.
                        └─> ClassesService.flatMap(…)(this: undefined, candidate: ts.ClassDeclaration): ts.Declaration[] [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:218]
                          └─> ClassesService.readMemberDeclarations(…): ts.Declaration[] [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:138]
                             ↳ Reads one member's concrete declarations off a candidate class.
                            └─> ClassesService.filter(…)(member: ts.MethodDeclaration | ts.PropertyDeclaration): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:152]
```

<details>
<summary>44 more call stacks</summary>

**4. `LimitsCommand.run`** — depth ≥ 9 · decorated-method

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
            └─> ConfigurationFileService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:210]
               ↳ Loads a configuration, returning the authored object and the file it came from.
              └─> ConfigurationFileService.resolveConfigurationPath(configurationPath: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:99]
                 ↳ Resolves a configuration path against the working directory, and nothing else.
                └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:77]
```

**5. `BreadthCommand.parseAddresses`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseAddresses(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:116]
   ↳ Parses `--addresses`, a comma-separated list of callable addresses.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**6. `BreadthCommand.parseConfig`** — depth ≥ 4 · decorated-method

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

**7. `BreadthCommand.parseDirectories`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseDirectories(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:140]
   ↳ Parses `--directories`, a comma-separated list of project directories.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**8. `BreadthCommand.parseEntryPointAddresses`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseEntryPointAddresses(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:149]
   ↳ Parses `--entry-point-addresses`, overriding `entryPoints.addresses`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**9. `BreadthCommand.parseEntryPointDecorators`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseEntryPointDecorators(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:158]
   ↳ Parses `--entry-point-decorators`, overriding `entryPoints.decorators`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**10. `BreadthCommand.parseExclude`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseExclude(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:167]
   ↳ Parses `--exclude`, overriding `exclude`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**11. `BreadthCommand.parseExcludeCallees`** — depth 4 · decorated-method

```text
🚀 BreadthCommand.parseExcludeCallees(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:176]
   ↳ Parses `--exclude-callees`, overriding `excludeCallees`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**12. `CallidescopeCommand.parseConfig`** — depth ≥ 4 · decorated-method

```text
🚀 CallidescopeCommand.parseConfig(value: string | undefined): string [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:178]
   ↳ Parses `--config`, which every command that loads a configuration requires.
  └─> ConfigurationService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:128]
     ↳ Reads the configuration path, refusing an absent or blank one by surface.
    └─> InputService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:178]
       ↳ Trims the configuration path, refusing an absent or blank one, and names the surface it came from.
      └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
         ↳ Trims an optional string option, treating blank as absent.
```

**13. `CallidescopeCommand.parseDirectories`** — depth 4 · decorated-method

```text
🚀 CallidescopeCommand.parseDirectories(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:192]
   ↳ Parses `--directories`, a comma-separated list of project directories.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**14. `CallidescopeCommand.parseEntryPointAddresses`** — depth 4 · decorated-method

```text
🚀 CallidescopeCommand.parseEntryPointAddresses(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:201]
   ↳ Parses `--entry-point-addresses`, overriding `entryPoints.addresses`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**15. `CallidescopeCommand.parseEntryPointDecorators`** — depth 4 · decorated-method

```text
🚀 CallidescopeCommand.parseEntryPointDecorators(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:210]
   ↳ Parses `--entry-point-decorators`, overriding `entryPoints.decorators`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**16. `CallidescopeCommand.parseExclude`** — depth 4 · decorated-method

```text
🚀 CallidescopeCommand.parseExclude(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:219]
   ↳ Parses `--exclude`, overriding `exclude`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**17. `CallidescopeCommand.parseExcludeCallees`** — depth 4 · decorated-method

```text
🚀 CallidescopeCommand.parseExcludeCallees(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:228]
   ↳ Parses `--exclude-callees`, overriding `excludeCallees`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**18. `DepthCommand.parseAddresses`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseAddresses(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:116]
   ↳ Parses `--addresses`, a comma-separated list of callable addresses.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**19. `DepthCommand.parseConfig`** — depth ≥ 4 · decorated-method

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

**20. `DepthCommand.parseDirectories`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseDirectories(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:140]
   ↳ Parses `--directories`, a comma-separated list of project directories.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**21. `DepthCommand.parseEntryPointAddresses`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseEntryPointAddresses(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:149]
   ↳ Parses `--entry-point-addresses`, overriding `entryPoints.addresses`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**22. `DepthCommand.parseEntryPointDecorators`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseEntryPointDecorators(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:158]
   ↳ Parses `--entry-point-decorators`, overriding `entryPoints.decorators`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**23. `DepthCommand.parseExclude`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseExclude(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:167]
   ↳ Parses `--exclude`, overriding `exclude`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**24. `DepthCommand.parseExcludeCallees`** — depth 4 · decorated-method

```text
🚀 DepthCommand.parseExcludeCallees(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:176]
   ↳ Parses `--exclude-callees`, overriding `excludeCallees`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80]
     ↳ Splits a comma-separated flag value into its parts.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
       ↳ Splits a comma-separated flag into trimmed, non-empty entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**25. `LimitsCommand.parseConfig`** — depth ≥ 4 · decorated-method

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

**26. `BreadthCommand.parseFormat`** — depth 3 · decorated-method

```text
🚀 BreadthCommand.parseFormat(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:187]
   ↳ Parses `--format`, carried through as written: the resolver that knows the formats refuses an unknown one.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**27. `BreadthCommand.parseIncludeExportedFunctions`** — depth 3 · decorated-method

```text
🚀 BreadthCommand.parseIncludeExportedFunctions(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:198]
   ↳ Parses `--include-exported-functions`, carried through as written like `--format`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**28. `BreadthCommand.parseIncludeOrphans`** — depth 3 · decorated-method

```text
🚀 BreadthCommand.parseIncludeOrphans(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:209]
   ↳ Parses `--include-orphans`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**29. `BreadthCommand.parseIncludeTests`** — depth 3 · decorated-method

```text
🚀 BreadthCommand.parseIncludeTests(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:218]
   ↳ Parses `--include-tests`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**30. `CallidescopeCommand.parseFormat`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseFormat(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:239]
   ↳ Parses `--format`, which decides what the run prints.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**31. `CallidescopeCommand.parseIncludeExportedFunctions`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseIncludeExportedFunctions(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:250]
   ↳ Parses `--include-exported-functions`, carried through as written like `--format`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**32. `CallidescopeCommand.parseIncludeOrphans`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseIncludeOrphans(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:261]
   ↳ Parses `--include-orphans`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**33. `CallidescopeCommand.parseIncludeTests`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseIncludeTests(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:270]
   ↳ Parses `--include-tests`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**34. `CallidescopeCommand.parseJson`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseJson(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:279]
   ↳ Parses `--json`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**35. `CallidescopeCommand.parseMarkdown`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseMarkdown(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:289]
   ↳ Parses `--markdown`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**36. `CallidescopeCommand.parseMaximumCallableBreadth`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseMaximumCallableBreadth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:302]
   ↳ Parses `--maximum-callable-breadth`, overriding `limits.maximumCallableBreadth`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**37. `CallidescopeCommand.parseMaximumCallableDepth`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseMaximumCallableDepth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:313]
   ↳ Parses `--maximum-callable-depth`, overriding `limits.maximumCallableDepth`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**38. `CallidescopeCommand.parseMaximumComponentBreadth`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseMaximumComponentBreadth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:324]
   ↳ Parses `--maximum-component-breadth`, overriding its configured React limit.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**39. `CallidescopeCommand.parseMaximumComponentDepth`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseMaximumComponentDepth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:335]
   ↳ Parses `--maximum-component-depth`, overriding its configured React limit.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**40. `CallidescopeCommand.parseMaximumDomBreadth`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseMaximumDomBreadth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:346]
   ↳ Parses `--maximum-dom-breadth`, overriding its configured React limit.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**41. `CallidescopeCommand.parseMaximumDomDepth`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseMaximumDomDepth(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:355]
   ↳ Parses `--maximum-dom-depth`, overriding its configured React limit.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**42. `CallidescopeCommand.parseMermaid`** — depth 3 · decorated-method

```text
🚀 CallidescopeCommand.parseMermaid(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:364]
   ↳ Parses `--mermaid`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**43. `DepthCommand.parseFormat`** — depth 3 · decorated-method

```text
🚀 DepthCommand.parseFormat(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:187]
   ↳ Parses `--format`, carried through as written: the resolver that knows the formats refuses an unknown one.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**44. `DepthCommand.parseIncludeExportedFunctions`** — depth 3 · decorated-method

```text
🚀 DepthCommand.parseIncludeExportedFunctions(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:198]
   ↳ Parses `--include-exported-functions`, carried through as written like `--format`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**45. `DepthCommand.parseIncludeOrphans`** — depth 3 · decorated-method

```text
🚀 DepthCommand.parseIncludeOrphans(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:209]
   ↳ Parses `--include-orphans`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**46. `DepthCommand.parseIncludeTests`** — depth 3 · decorated-method

```text
🚀 DepthCommand.parseIncludeTests(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:218]
   ↳ Parses `--include-tests`, overriding the entry-point rule.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85]
     ↳ Reads a flag that may have been written without a value.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**47. `main`** — depth 2 · module-bootstrap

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
| `CallidescopeCommand.run` | 8 | `CallidescopeCommand.rejectUnknownCommand`, `RunService.prepare`, `CallidescopeCommand.reportRejection`, `CallidescopeCommand.logStart`, `CallidescopeService.trace`, `CallidescopeCommand.logAnalysis`, `CallidescopeCommand.deliver`, `CallidescopeCommand.reportRefusal` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:392` |
| `BreadthCommand.printBreadth` | 6 | `ConfigurationService.resolveFormatOption`, `AddressLookupService.locate`, `BreadthCommand.reject`, `readRejectionHeadline`, `BreadthCommand.resolveAddresses`, `AddressLookupService.renderBreadth` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:46` |
| `DepthCommand.printDepth` | 6 | `ConfigurationService.resolveFormatOption`, `AddressLookupService.locate`, `DepthCommand.reject`, `readRejectionHeadline`, `DepthCommand.resolveAddresses`, `AddressLookupService.renderDepth` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:46` |

<details>
<summary>56 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CallidescopeCommand.deliver` | 5 | `RunService.render`, `CallidescopeCommand.reportRejection`, `RunService.sync`, `CallidescopeCommand.logFinish`, `ReportFindingsService.reportFindings` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:61` |
| `LimitsCommand.run` | 5 | `LimitsService.list`, `LimitsCommand.reject`, `readRejectionHeadline`, `RenderLimitsService.render`, `readRefusalHeadline` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/limits.command.ts:79` |
| `BreadthCommand.run` | 3 | `BreadthCommand.printBreadth`, `readRefusalHeadline`, `BreadthCommand.reject` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:230` |
| `DepthCommand.run` | 3 | `DepthCommand.printDepth`, `readRefusalHeadline`, `DepthCommand.reject` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:230` |
| `RenderLimitsService.renderTable` | 3 | `RenderLimitsService.renderRow`, `RenderLimitsService.map(…)`, `RenderLimitsService.map(…)` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/modules/render-limits/render-limits.service.ts:49` |
| `BreadthCommand.resolveAddresses` | 2 | `ConfigurationService.promptForAutocompleteMultiselect`, `AddressLookupService.listAddresses` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:95` |
| `CallidescopeCommand.rejectUnknownCommand` | 2 | `CallidescopeCommand.reject`, `buildUnknownCommandMessage` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:134` |
| `CallidescopeCommand.reportRefusal` | 2 | `readRefusalHeadline`, `CallidescopeCommand.reject` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:144` |
| `CallidescopeCommand.reportRejection` | 2 | `CallidescopeCommand.reject`, `readRejectionHeadline` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:155` |
| `DepthCommand.resolveAddresses` | 2 | `ConfigurationService.promptForAutocompleteMultiselect`, `AddressLookupService.listAddresses` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:95` |
| `RenderLimitsService.map(…)` | 2 | `RenderLimitsService.renderRow`, `RenderLimitsService.renderProject` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/modules/render-limits/render-limits.service.ts:53` |
| `readRefusalHeadline` | 1 | `isRefusedProjectConfiguration` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.constants.ts:44` |
| `BreadthCommand.parseAddresses` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:116` |
| `BreadthCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:126` |
| `BreadthCommand.parseDirectories` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:140` |
| `BreadthCommand.parseEntryPointAddresses` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:149` |
| `BreadthCommand.parseEntryPointDecorators` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:158` |
| `BreadthCommand.parseExclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:167` |
| `BreadthCommand.parseExcludeCallees` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:176` |
| `BreadthCommand.parseFormat` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:187` |
| `BreadthCommand.parseIncludeExportedFunctions` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:198` |
| `BreadthCommand.parseIncludeOrphans` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:209` |
| `BreadthCommand.parseIncludeTests` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/breadth/breadth.command.ts:218` |
| `CallidescopeCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:178` |
| `CallidescopeCommand.parseDirectories` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:192` |
| `CallidescopeCommand.parseEntryPointAddresses` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:201` |
| `CallidescopeCommand.parseEntryPointDecorators` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:210` |
| `CallidescopeCommand.parseExclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:219` |
| `CallidescopeCommand.parseExcludeCallees` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:228` |
| `CallidescopeCommand.parseFormat` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:239` |
| `CallidescopeCommand.parseIncludeExportedFunctions` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:250` |
| `CallidescopeCommand.parseIncludeOrphans` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:261` |
| `CallidescopeCommand.parseIncludeTests` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:270` |
| `CallidescopeCommand.parseJson` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:279` |
| `CallidescopeCommand.parseMarkdown` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:289` |
| `CallidescopeCommand.parseMaximumCallableBreadth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:302` |
| `CallidescopeCommand.parseMaximumCallableDepth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:313` |
| `CallidescopeCommand.parseMaximumComponentBreadth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:324` |
| `CallidescopeCommand.parseMaximumComponentDepth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:335` |
| `CallidescopeCommand.parseMaximumDomBreadth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:346` |
| `CallidescopeCommand.parseMaximumDomDepth` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:355` |
| `CallidescopeCommand.parseMermaid` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/callidescope/callidescope.command.ts:364` |
| `DepthCommand.parseAddresses` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:116` |
| `DepthCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:126` |
| `DepthCommand.parseDirectories` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:140` |
| `DepthCommand.parseEntryPointAddresses` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:149` |
| `DepthCommand.parseEntryPointDecorators` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:158` |
| `DepthCommand.parseExclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:167` |
| `DepthCommand.parseExcludeCallees` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:176` |
| `DepthCommand.parseFormat` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:187` |
| `DepthCommand.parseIncludeExportedFunctions` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:198` |
| `DepthCommand.parseIncludeOrphans` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:209` |
| `DepthCommand.parseIncludeTests` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/depth/depth.command.ts:218` |
| `RenderLimitsService.render` | 1 | `RenderLimitsService.renderTable` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/modules/render-limits/render-limits.service.ts:67` |
| `LimitsCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-cli/src/modules/limits/limits.command.ts:63` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/ic-suite/callidescope/callidescope-cli/src/callidescope-cli.main.ts:14` |

</details>
<!-- callidescope:end -->
