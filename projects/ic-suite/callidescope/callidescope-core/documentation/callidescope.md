<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 544 |
| Files | 141 |
| Calls traced | 664 |
| Call stacks | 34 |
| Deepest stack | 13 |
| Stacks through recursion | 3 |
| Unfollowable calls | 21 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 13 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `AddressLookupService.locate`** — depth ≥ 13 · exported

```text
🚀 AddressLookupService.locate(…): Promise<LocateResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:215]
   ↳ Loads the configuration and traces the workspace, matching nothing yet.
  └─> CallidescopeService.locate(args: MeasureArguments): Promise<LocateOutcome> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:385]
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

**2. `AddressLookupService.renderDepth`** — depth ≥ 13 · exported

```text
🚀 AddressLookupService.renderDepth(…): RenderResult [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:275]
   ↳ Renders every call stack above and below each address. Every address that did not match comes back in one rejection.
  └─> AddressLookupService.rejectProblems(…)(): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:279]
    └─> AddressLookupService.buildDepth(args: { addresses: readonly string[]; workspace: LocatedWorkspace; }): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:98]
       ↳ Renders every call stack above and below each address, throwing every address that did not match.
      └─> AddressReportService.renderDepthReports(args: RenderDepthReportsArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:252]
         ↳ Renders several callables' traced paths as one document. JSON is always an array, whatever the address count.
        └─> AddressReportService.map(…)(report: DepthReport): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:262]
          └─> AddressReportService.renderDepth(args: RenderDepthArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:206]
             ↳ Renders the paths traced above and below one callable.
            └─> AddressReportService.renderDepthStacks(…): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:86]
               ↳ Renders one direction's paths as headed, fenced trees.
              └─> AddressReportService.map(…)(stack: CallAddressStack, index: number): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:97]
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

**3. `RunService.sync`** — depth ≥ 13 · exported

```text
🚀 RunService.sync(args: TracedRunArguments): readonly string[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:278]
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
<summary>31 more call stacks</summary>

**4. `SideMeasurementService.measure`** — depth ≥ 13 · orphan-root

```text
🚀 SideMeasurementService.measure(args: string[]): Promise<void> [projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/side-measurement/side-measurement.service.ts:170]
   ↳ Measures what the first file asks for, and writes the outcome into the second.
  └─> SideMeasurementService.prepare(…): Promise<{ absent: string[]; isEmpty: boolean; measureArguments: MeasureArguments; }> [projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/side-measurement/side-measurement.service.ts:114]
     ↳ The arguments of one measurement, and the directories that hold no project.
    └─> SideMeasurementService.locateProjects(…): { absent: string[]; present: string[]; } [projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/side-measurement/side-measurement.service.ts:82]
       ↳ Where this side holds the projects asked for, by the folder each has after the branch, and those it lacks.
      └─> SideMeasurementService.isProject(workspaceRoot: string, folder: string): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/side-measurement/side-measurement.service.ts:88]
        └─> SideMeasurementService.holdsProject(…): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/side-measurement/side-measurement.service.ts:56]
           ↳ Whether a side holds a project at a folder. A root that only holds other projects is none, tsconfig or not.
          └─> TracedProjectsService.tracesRoot(args: TracedProjectsArguments): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:123]
             ↳ Whether a run of the whole workspace traces the project at its root.
            └─> TracedProjectsService.select(…): TracedProjects [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:77]
               ↳ Finds the projects a run starts from, and every one of the workspace.
              └─> TracedProjectsService.isContainingRoot(projects: readonly WorkspaceProject[], args: TracedProjectsArguments): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:40]
                 ↳ Whether the root only holds other projects. Having its own configuration is what makes it one of them.
                └─> ConfigurationService.hasProjectConfiguration(args: HasProjectConfigurationArguments): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:61]
                   ↳ Whether a project has a configuration file of its own.
                  └─> ProjectConfigurationService.hasProjectConfiguration(…): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:353]
                     ↳ Whether a project has a configuration file of its own, which the file a run was pointed at is not.
                    └─> ProjectConfigurationService.locateProjectConfiguration(…): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:312]
                       ↳ The file a project's configuration is read from, whether or not it exists.
                      └─> ConfigurationService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:56]
                         ↳ Whether a file exists at exactly this path.
                        └─> ConfigurationFileService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:206]
                           ↳ Whether a file exists at exactly this path. Nothing is searched for.
```

**5. `CallidescopeService.locate`** — depth ≥ 12 · exported

```text
🚀 CallidescopeService.locate(args: MeasureArguments): Promise<LocateOutcome> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:385]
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

**6. `CallidescopeService.measure`** — depth ≥ 12 · exported

```text
🚀 CallidescopeService.measure(args: MeasureArguments): Promise<CallidescopeMeasurement> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:399]
   ↳ Measures a workspace and returns everything the run found.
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

**7. `AddressLookupService.renderBreadth`** — depth ≥ 11 · exported

```text
🚀 AddressLookupService.renderBreadth(…): RenderResult [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:264]
   ↳ Renders each address's direct callers and callees. Every address that did not match comes back in one rejection.
  └─> AddressLookupService.rejectProblems(…)(): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:268]
    └─> AddressLookupService.buildBreadth(args: { addresses: readonly string[]; workspace: LocatedWorkspace; }): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:56]
       ↳ Renders each address's direct callers and callees, throwing every address that did not match.
      └─> AddressReportService.renderBreadthReports(args: RenderBreadthReportsArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:191]
         ↳ Renders several callables' direct calls as one document. JSON is always an array, whatever the address count.
        └─> AddressReportService.map(…)(report: BreadthReport): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:201]
          └─> AddressReportService.renderBreadth(args: RenderBreadthArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:155]
             ↳ Renders one callable's direct callers and callees.
            └─> AddressReportService.renderBreadthDiagram(args: RenderBreadthArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/address-report/address-report.service.ts:63]
               ↳ Draws every callee and caller as one diagram, the target as a stadium.
              └─> MermaidReportService.renderStacks(args: { stacks: readonly FramedStack[]; }): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:178]
                 ↳ Draws every stack that fits, deepest first, and says what did not.
                └─> MermaidReportService.addStack(args: { diagram: MermaidDiagram; stack: FramedStack; }): void [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:67]
                   ↳ Draws one stack into the diagram, reusing whatever it already holds.
                  └─> MermaidReportService.addFrame(…): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:39]
                     ↳ Draws one frame, or returns the identifier it already has.
                    └─> MermaidReportService.renderLabel(frame: StackFrame): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/modules/mermaid-report/mermaid-report.service.ts:104]
                       ↳ Renders a frame's label, escaping what mermaid would read as syntax.
```

**8. `RunService.render`** — depth 11 · exported

```text
🚀 RunService.render(args: TracedRunArguments): RenderResult [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:211]
   ↳ Checks the outcome and renders the report the host prints, in the requested format.
  └─> RunService.renderMarkdown(args: RenderMarkdownArguments): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:257]
     ↳ Renders a result as a markdown tree, or as a diagram when asked for mermaid.
    └─> MarkdownReportService.renderRun(args: RenderRunArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:341]
       ↳ Renders a whole run, for a terminal or a report file. Opens with the summary, the project index, and the headroom.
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

**9. `GraphService.measureReact`** — depth 11 · orphan-root

```text
🚀 GraphService.measureReact(args: MeasureReactArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/graph.service.ts:55]
   ↳ Measures component and DOM findings below the supplied React roots.
  └─> ReactGraphService.measureGroups(…): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/react-graph.service.ts:34]
     ↳ Builds shared component and DOM contexts once and evaluates each root group.
    └─> ComponentMeasurementService.measureRoot(args: MeasureComponentRootArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service.ts:96]
       ↳ Measures one component root against its project's component limits.
      └─> ComponentTreeService.combineFallbackChildren(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:58]
         ↳ Preserves template roots and marks fallback children as lower-bound paths.
        └─> ComponentTreeService.combineNodes(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:92]
           ↳ Measures sibling nodes and accumulates their direct component counts.
          └─> ComponentTreeService.measureComponentNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:180]
             ↳ Measures traced, vendored, and recursive component nodes.
            └─> ComponentTreeService.measureComponentOutput(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:219]
               ↳ Measures template output and routes passed children through its slot.
              └─> ComponentTreeService.measureNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:265]
                 ↳ Measures one node, expanding traced components into their templates.
                └─> ComponentTreeService.measureComponent(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:320]
                   ↳ Expands a component template and memoizes by children and visited set.
                  └─> ComponentChildrenService.attachChildren(…): { found: boolean; roots: readonly ReactNode[]; } [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-children/component-children.service.ts:68]
                     ↳ Attaches children at the selected slot, preserving other node identities.
                    └─> ComponentChildrenService.findSlotPath(…): readonly ComponentChildrenPathSegment[] | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-children/component-children.service.ts:23]
                       ↳ Finds the slot by identity without recursing through the template tree.
```

**10. `RunService.renderMarkdown`** — depth 10 · exported

```text
🚀 RunService.renderMarkdown(args: RenderMarkdownArguments): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:257]
   ↳ Renders a result as a markdown tree, or as a diagram when asked for mermaid.
  └─> MarkdownReportService.renderRun(args: RenderRunArguments): string [projects/ic-suite/callidescope/callidescope-output/src/modules/report/markdown-report.service.ts:341]
     ↳ Renders a whole run, for a terminal or a report file. Opens with the summary, the project index, and the headroom.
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

**11. `ComponentMeasurementService.measureComponents`** — depth 10 · orphan-root

```text
🚀 ComponentMeasurementService.measureComponents(args: MeasureReactArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service.ts:75]
   ↳ Measures component depth and breadth across the supplied roots.
  └─> ComponentMeasurementService.measureRoot(args: MeasureComponentRootArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service.ts:96]
     ↳ Measures one component root against its project's component limits.
    └─> ComponentTreeService.combineFallbackChildren(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:58]
       ↳ Preserves template roots and marks fallback children as lower-bound paths.
      └─> ComponentTreeService.combineNodes(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:92]
         ↳ Measures sibling nodes and accumulates their direct component counts.
        └─> ComponentTreeService.measureComponentNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:180]
           ↳ Measures traced, vendored, and recursive component nodes.
          └─> ComponentTreeService.measureComponentOutput(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:219]
             ↳ Measures template output and routes passed children through its slot.
            └─> ComponentTreeService.measureNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:265]
               ↳ Measures one node, expanding traced components into their templates.
              └─> ComponentTreeService.measureComponent(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:320]
                 ↳ Expands a component template and memoizes by children and visited set.
                └─> ComponentChildrenService.attachChildren(…): { found: boolean; roots: readonly ReactNode[]; } [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-children/component-children.service.ts:68]
                   ↳ Attaches children at the selected slot, preserving other node identities.
                  └─> ComponentChildrenService.findSlotPath(…): readonly ComponentChildrenPathSegment[] | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-children/component-children.service.ts:23]
                     ↳ Finds the slot by identity without recursing through the template tree.
```

**12. `DomMeasurementService.measureDom`** — depth 10 · orphan-root

```text
🚀 DomMeasurementService.measureDom(args: MeasureReactArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service.ts:88]
   ↳ Measures DOM depth, breadth, and unresolved paths across the supplied roots.
  └─> DomMeasurementService.measureRoot(args: MeasureDomRootArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service.ts:109]
     ↳ Measures one component root against its project's DOM limits.
    └─> DomTreeService.combineNodes(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:66]
       ↳ Measures sibling nodes and accumulates their direct DOM counts.
      └─> DomTreeService.measureComponentNode(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:142]
         ↳ Measures traced, vendored, and recursive component nodes for DOM output.
        └─> DomTreeService.measureComponentOutput(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:179]
           ↳ Measures template output and routes passed children through its slot.
          └─> DomTreeService.measureNode(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:225]
             ↳ Measures one JSX node, expanding traced components into their DOM output.
            └─> DomTreeService.measureComponent(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:317]
               ↳ Expands a component template's DOM output and memoizes by children and cycle path.
              └─> DomTreeService.combineFallbackChildren(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:31]
                 ↳ Preserves template roots and marks fallback children as lower-bound paths.
                └─> DomTreeService.prependFrame(summary: DomNodeSummary, frame: ReactFrame): DomNodeSummary [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:296]
                   ↳ Prepends one frame to each retained DOM metric and unresolved path.
                  └─> DomTreeService.map(…)(frames: readonly ReactFrame[]): ReactFrame[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:310]
```

**13. `RunService.prepare`** — depth ≥ 9 · exported

```text
🚀 RunService.prepare(args: PrepareArguments): Promise<PrepareResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:198]
   ↳ Reads the command line and its configuration into one run, offering a format at a terminal.
  └─> RunService.prepareRun(args: PrepareArguments): Promise<PrepareResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:103]
     ↳ Reads the command line and its configuration into one run, throwing what it refuses.
    └─> ConfigurationService.prepareRun(…): Promise<RunPreparation> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:110]
       ↳ Reads a command line and its configuration into what the run will do, rooted where the run was started.
      └─> RunPlanService.prepareRun(…): Promise<RunPreparation> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:159]
         ↳ Reads the command line and configuration into what the run will do. Refusals are returned rather than reported.
        └─> RunPlanService.selectMode(options: Partial<CallidescopeCommandOptions>): RunModeSelection [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:239]
           ↳ Reads the flags into what the run writes and fails on. `--write` with `--check reports` is refused.
          └─> RunPlanService.readCheckNames(options: Partial<CallidescopeCommandOptions>, errors: string[]): Set<string> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:58]
             ↳ Reads `--check` into the checks a run fails on: every limit without it, none for `--write` alone.
            └─> RunPlanService.validateCheckNames(names: string[], errors: string[]): Set<string> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:88]
               ↳ Keeps the names `--check` knows and complains about the rest.
              └─> RunPlanService.describeAcceptedCheckNames(problem: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:51]
                 ↳ States what `--check` accepts, in front of whatever went wrong.
                └─> RunPlanService.map(…)(name: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:52]
```

**14. `BranchComparisonService.compareReferences`** — depth ≥ 9 · exported

```text
🚀 BranchComparisonService.compareReferences(args: CompareReferencesArguments): Promise<CallidescopeComparison> [projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:129]
   ↳ What the call stacks of two refs differ in.
  └─> SnapshotsService.open(args: CompareArguments): Branch [projects/common/processes/src/modules/snapshots/snapshots.service.ts:267]
     ↳ Writes out the branch and the point where it left `base` into temporary folders named from `prefix`, which the caller…
    └─> SnapshotsService.resolve({ base, head, workingDirectory, }: Omit<CompareArguments, "prefix">): Revisions [projects/common/processes/src/modules/snapshots/snapshots.service.ts:325]
       ↳ The commits to compare: the head's, and where it left the base.
      └─> SnapshotsService.resolveBase(…): { baseCommit: string; baseName: string; } [projects/common/processes/src/modules/snapshots/snapshots.service.ts:142]
         ↳ The base's name and commit: the one named, or origin's of that name.
        └─> SnapshotsService.resolveCommit(root: string, reference: string): string | undefined [projects/common/processes/src/modules/snapshots/snapshots.service.ts:162]
           ↳ The commit a ref names, if any. A leading `-` would read as an option.
          └─> SnapshotsService.findCommit(root: string, args: string[]): string | undefined [projects/common/processes/src/modules/snapshots/snapshots.service.ts:112]
             ↳ The commit git answers with, if any.
            └─> SnapshotsService.run({ args, directory, index }: GitArguments): ExecutionResult [projects/common/processes/src/modules/snapshots/snapshots.service.ts:174]
               ↳ Runs git with an argument list, never a shell. Never throws.
              └─> ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
                 ↳ This process's environment, less the variables named.
                └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**15. `TracedProjectsService.tracesRoot`** — depth ≥ 8 · exported

```text
🚀 TracedProjectsService.tracesRoot(args: TracedProjectsArguments): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:123]
   ↳ Whether a run of the whole workspace traces the project at its root.
  └─> TracedProjectsService.select(…): TracedProjects [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:77]
     ↳ Finds the projects a run starts from, and every one of the workspace.
    └─> TracedProjectsService.isContainingRoot(projects: readonly WorkspaceProject[], args: TracedProjectsArguments): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:40]
       ↳ Whether the root only holds other projects. Having its own configuration is what makes it one of them.
      └─> ConfigurationService.hasProjectConfiguration(args: HasProjectConfigurationArguments): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:61]
         ↳ Whether a project has a configuration file of its own.
        └─> ProjectConfigurationService.hasProjectConfiguration(…): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:353]
           ↳ Whether a project has a configuration file of its own, which the file a run was pointed at is not.
          └─> ProjectConfigurationService.locateProjectConfiguration(…): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:312]
             ↳ The file a project's configuration is read from, whether or not it exists.
            └─> ConfigurationService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:56]
               ↳ Whether a file exists at exactly this path.
              └─> ConfigurationFileService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:206]
                 ↳ Whether a file exists at exactly this path. Nothing is searched for.
```

**16. `LimitsService.list`** — depth ≥ 8 · exported

```text
🚀 LimitsService.list(args: ListLimitsArguments): Promise<ListResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:87]
   ↳ Resolves every project's limits, workspace default first.
  └─> TracedProjectsService.select(…): TracedProjects [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:77]
     ↳ Finds the projects a run starts from, and every one of the workspace.
    └─> TracedProjectsService.isContainingRoot(projects: readonly WorkspaceProject[], args: TracedProjectsArguments): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:40]
       ↳ Whether the root only holds other projects. Having its own configuration is what makes it one of them.
      └─> ConfigurationService.hasProjectConfiguration(args: HasProjectConfigurationArguments): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:61]
         ↳ Whether a project has a configuration file of its own.
        └─> ProjectConfigurationService.hasProjectConfiguration(…): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:353]
           ↳ Whether a project has a configuration file of its own, which the file a run was pointed at is not.
          └─> ProjectConfigurationService.locateProjectConfiguration(…): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:312]
             ↳ The file a project's configuration is read from, whether or not it exists.
            └─> ConfigurationService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:56]
               ↳ Whether a file exists at exactly this path.
              └─> ConfigurationFileService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:206]
                 ↳ Whether a file exists at exactly this path. Nothing is searched for.
```

**17. `TracedProjectsService.select`** — depth ≥ 7 · exported

```text
🚀 TracedProjectsService.select(…): TracedProjects [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:77]
   ↳ Finds the projects a run starts from, and every one of the workspace.
  └─> TracedProjectsService.isContainingRoot(projects: readonly WorkspaceProject[], args: TracedProjectsArguments): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:40]
     ↳ Whether the root only holds other projects. Having its own configuration is what makes it one of them.
    └─> ConfigurationService.hasProjectConfiguration(args: HasProjectConfigurationArguments): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:61]
       ↳ Whether a project has a configuration file of its own.
      └─> ProjectConfigurationService.hasProjectConfiguration(…): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:353]
         ↳ Whether a project has a configuration file of its own, which the file a run was pointed at is not.
        └─> ProjectConfigurationService.locateProjectConfiguration(…): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:312]
           ↳ The file a project's configuration is read from, whether or not it exists.
          └─> ConfigurationService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:56]
             ↳ Whether a file exists at exactly this path.
            └─> ConfigurationFileService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:206]
               ↳ Whether a file exists at exactly this path. Nothing is searched for.
```

**18. `CallablesService.visit`** — depth 6 · orphan-root

```text
🚀 CallablesService.visit(node: ts.Node): void [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:49]
  └─> CallablesService.describe(args: DescribeCallableArguments): DiscoveredCallable [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:120]
     ↳ Turns one declaration into a fully described node.
    └─> CallableIdentityService.readDisplayName(declaration: CallableDeclaration): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:125]
       ↳ Builds the qualified name a report prints for a callable.
      └─> CallableIdentityService.readMemberName(declaration: CallableDeclaration): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:187]
         ↳ Reads the member name, falling back to the shape it was written in.
        └─> CallableIdentityService.readBindingName(node: ts.Node): string | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:62]
           ↳ Reads the name a property, variable, or parameter declaration binds.
          └─> CallableIdentityService.readNameText(name: ts.PropertyName): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:91]
             ↳ A member's name as written, a computed one brackets and all.
```

**19. `RunService.plan`** — depth ≥ 5 · exported

```text
🚀 RunService.plan(args: PlanTraceArguments): Promise<PlanResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:168]
   ↳ Reads a configuration file into one trace's arguments, resolving a relative path against the workspace root.
  └─> ConfigurationService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:71]
     ↳ Loads a configuration, and says what the file itself declared and which file answered.
    └─> ConfigurationFileService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:225]
       ↳ Loads a configuration, returning the authored object and the file it came from.
      └─> ConfigurationFileService.resolveConfigurationPath(configurationPath: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:105]
         ↳ Resolves a configuration path against the working directory, and nothing else.
        └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:77]
```

**20. `ProgramService.resolveProjectFiles`** — depth ≥ 5 · orphan-root

```text
🚀 ProgramService.resolveProjectFiles(project: WorkspaceProject): readonly string[] [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:262]
  └─> ProgramService.buildProgram(args: { project: WorkspaceProject; workspaceRoot: string; }): ProjectProgram [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:115]
     ↳ Builds one project's program, checker, and owned-file set.
    └─> CompilerHostService.createHost(args: { options: ts.CompilerOptions; workspaceRoot: string; }): ts.CompilerHost [projects/ic-suite/callidescope/callidescope-core/src/modules/program/compiler-host.service.ts:99]
       ↳ Creates a compiler host that reuses parsed source files. `setParentNodes` is on because the package reads…
      └─> CompilerHostService.resolveModuleCache(options: ts.CompilerOptions, workspaceRoot: string): ts.ModuleResolutionCache [projects/ic-suite/callidescope/callidescope-core/src/modules/program/compiler-host.service.ts:63]
         ↳ Returns the module resolution cache for one working directory.
        └─> CompilerHostService.createModuleResolutionCache(…)(fileName: string): string [projects/ic-suite/callidescope/callidescope-core/src/modules/program/compiler-host.service.ts:75]
```

**21. `FileFilterService.buildFileFilter`** — depth 4 · exported

```text
🚀 FileFilterService.buildFileFilter(args: BuildExclusionsArguments): FileFilter [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:134]
   ↳ Builds the predicate deciding which files stay out of the graph, from the run's own workspace-relative exclusions.
  └─> FileFilterService.listIgnoredFiles(args: { ignorePath: string; workspaceRoot: string; }): string[] [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:81]
     ↳ Asks git which tracked files an ignore file excludes, rather than reimplementing gitignore matching.
    └─> ExecutionService.readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv [projects/common/processes/src/modules/execution/execution.service.ts:383]
       ↳ This process's environment, less the variables named.
      └─> ExecutionService.filter(…)([name]: [string, string | undefined]): boolean [projects/common/processes/src/modules/execution/execution.service.ts:385]
```

**22. `AddressLookupService.listAddresses`** — depth 4 · exported

```text
🚀 AddressLookupService.listAddresses(workspace: LocatedWorkspace): string[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:205]
   ↳ Every traced callable, as an address that resolves to it. Lets a caller pick from what exists, not recall a name.
  └─> CallableAddressService.listAddresses(callablesById: ReadonlyMap<string, DiscoveredCallable>): string[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:188]
     ↳ Every callable a run discovered, written as an address that resolves to it, so the list is safe to pick from.
    └─> CallableAddressService.map(…)(callable: DiscoveredCallable): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:199]
      └─> CallableAddressService.toAddress(node: CallableNode): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:129]
         ↳ Writes one callable as the address that names it, with no disambiguator.
```

**23. `AddressLookupService.resolve`** — depth 4 · exported

```text
🚀 AddressLookupService.resolve(args: ResolveLocatedAddressArguments): CallableAddressResolution [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:283]
   ↳ Matches an address against a workspace already traced.
  └─> CallableAddressService.resolve(args: ResolveAddressArguments): CallableAddressResolution [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:211]
     ↳ Resolves a callable address against every callable a run discovered.
    └─> CallableAddressService.parseAddress(args: { address: string; workspaceRoot: string; }): ParsedAddress | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:82]
       ↳ Splits a raw address into its file path and symbol path, if well formed.
      └─> CallableAddressService.parseSymbolPath(symbolPath: string): { displayName: string; line: number | undefined; } [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:111]
         ↳ Splits a `:<line>` disambiguator off the end of a symbol path, if present.
```

**24. `FileFilterService.isExcluded`** — depth ≥ 4 · orphan-root

```text
🚀 FileFilterService.isExcluded(workspaceRelativePath: string): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:176]
  └─> FileFilterService.isExcludedByOwningProject(…): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:49]
     ↳ True when the project owning a file excludes it with its own glob, matched relative to that project's root.
    └─> WorkspaceService.resolveOwningProject(…): WorkspaceProject | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:195]
       ↳ Names the traced project whose root most narrowly contains a file, or `undefined` when none does.
      └─> WorkspaceService.isContainedByRoot(args: { root: string; workspaceRelativePath: string; }): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:73]
         ↳ True when a project's root is a path-segment prefix of a file's path; the empty root contains every file.
```

**25. `CallableAddressService.listAddresses`** — depth 3 · exported

```text
🚀 CallableAddressService.listAddresses(callablesById: ReadonlyMap<string, DiscoveredCallable>): string[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:188]
   ↳ Every callable a run discovered, written as an address that resolves to it, so the list is safe to pick from.
  └─> CallableAddressService.map(…)(callable: DiscoveredCallable): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:199]
    └─> CallableAddressService.toAddress(node: CallableNode): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:129]
       ↳ Writes one callable as the address that names it, with no disambiguator.
```

**26. `CallableAddressService.resolve`** — depth 3 · exported

```text
🚀 CallableAddressService.resolve(args: ResolveAddressArguments): CallableAddressResolution [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:211]
   ↳ Resolves a callable address against every callable a run discovered.
  └─> CallableAddressService.parseAddress(args: { address: string; workspaceRoot: string; }): ParsedAddress | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:82]
     ↳ Splits a raw address into its file path and symbol path, if well formed.
    └─> CallableAddressService.parseSymbolPath(symbolPath: string): { displayName: string; line: number | undefined; } [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:111]
       ↳ Splits a `:<line>` disambiguator off the end of a symbol path, if present.
```

**27. `TracedProjectsService.searchesFolder`** — depth 3 · exported

```text
🚀 TracedProjectsService.searchesFolder(…): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:62]
   ↳ Whether the search for projects enters a folder, `.` being the workspace root.
  └─> TracedProjectsService.some(…)(name: string): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:70]
    └─> WorkspaceService.isSkippedFolder(…): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:169]
       ↳ True for a folder a whole-workspace scan never enters.
```

**28. `AddressLookupService.describeProblem`** — depth 3 · exported

```text
🚀 AddressLookupService.describeProblem(…): string | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:178]
   ↳ States why a resolution cannot be acted on, or nothing when it can. One message per failure kind.
  └─> CallableAddressService.describeCandidates(…): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:162]
     ↳ Names what an ambiguous address could have meant, each as an address that would pick it.
    └─> CallableAddressService.countCandidatesByLine(candidates: readonly CallableAddressCandidate[]): Map<number, number> [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:39]
       ↳ Counts how many candidates were declared on each line.
```

**29. `FileFilterService.isExcluded`** — depth 3 · orphan-root

```text
🚀 FileFilterService.isExcluded(workspaceRelativePath: string): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:158]
  └─> FileFilterService.some(…)(glob: string): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:160]
    └─> FileFilterService.matchesGlob(filePath: string, glob: string): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:118]
       ↳ Whether a glob matches a path, leading dots included.
```

**30. `ProgramService.get checker`** — depth 3 · orphan-root

```text
🚀 ProgramService.get checker(): ts.TypeChecker [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:161]
  └─> ProgramService.open(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:147]
    └─> ProgramService.create(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:141]
```

**31. `ProgramService.get program`** — depth 3 · orphan-root

```text
🚀 ProgramService.get program(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:167]
  └─> ProgramService.open(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:147]
    └─> ProgramService.create(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:141]
```

**32. `ProgramService.withChecker`** — depth ≥ 3 · orphan-root

```text
🚀 ProgramService.withChecker<Result>(use: (checker: ts.TypeChecker) => Result): Result [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:172]
  └─> ProgramService.open(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:147]
    └─> ProgramService.create(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:141]
```

**33. `CallableAddressService.describeCandidates`** — depth 2 · exported

```text
🚀 CallableAddressService.describeCandidates(…): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:162]
   ↳ Names what an ambiguous address could have meant, each as an address that would pick it.
  └─> CallableAddressService.countCandidatesByLine(candidates: readonly CallableAddressCandidate[]): Map<number, number> [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:39]
     ↳ Counts how many candidates were declared on each line.
```

**34. `BranchComparisonService.requestFor`** — depth 2 · orphan-root

```text
🚀 BranchComparisonService.requestFor({ directory }: Snapshot, side: Side): SideRequest [projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:75]
  └─> BranchComparisonService.flatMap(…)(…): [] | [readonly [string, string]] [projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:78]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `EdgesService.buildSiteEdges` | 8 | `EdgesService.collectCallbackEdges`, `EdgesService.resolveSite`, `EdgesService.filter(…)`, `EdgesService.filter(…)`, `EdgesService.filter(…)`, `EdgesService.map(…)`, `EdgesService.filter(…)`, `EdgesService.readLocation` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:55` |
| `CallidescopeService.discoverCallables` | 8 | `CallidescopeService.discoverPrograms`, `CallidescopeService.map(…)`, `CallidescopeService.loadProjectDeclarations`, `CallidescopeService.configureExternal`, `CallablesService.collect`, `FileFilterService.buildProjectFileFilter`, `CallidescopeService.map(…)`, `CallidescopeService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:205` |
| `LimitsService.list` | 8 | `ConfigurationService.loadConfigurationFile`, `readRejection`, `LimitsService.map(…)`, `TracedProjectsService.select`, `ConfigurationService.loadProjectConfigurations`, `ConfigurationService.resolveLimits`, `LimitsService.toWorkspaceRows`, `LimitsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:87` |

<details>
<summary>286 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CallablesService.describe` | 7 | `CallableIdentityService.readDisplayName`, `CallableIdentityService.readEnclosingTypeName`, `CallableIdentityService.buildId`, `CallableIdentityService.readKind`, `CallableIdentityService.readLocation`, `CallableIdentityService.readMemberName`, `CallableIdentityService.countStatements` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:120` |
| `CallStacksService.read` | 7 | `CallStacksService.filter(…)`, `CallStacksService.map(…)`, `CallStacksService.listCallees`, `CallStacksService.map(…)`, `CallStacksService.map(…)`, `CallStacksService.map(…)`, `CallStacksService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/call-stacks/call-stacks.service.ts:115` |
| `PackageExportsService.listExportedFiles` | 7 | `PackageExportsService.readManifest`, `ProgramService.toRealPath`, `PackageExportsService.map(…)`, `PackageExportsService.listSubpaths`, `PackageExportsService.flatMap(…)`, `PackageExportsService.flatMap(…)`, `PackageExportsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:171` |
| `CallidescopeService.measure` | 7 | `CallidescopeService.discoverCallables`, `GraphService.assembleCallables`, `EntriesService.resolve`, `GraphService.measureReactCollection`, `CallidescopeService.buildReactRootGroups`, `CallidescopeService.analyze`, `CallStacksService.read` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:399` |
| `BranchComparisonService.compareReferences` | 7 | `SnapshotsService.open`, `SnapshotsService.prepare`, `ProjectMovesService.pairProjects`, `FileMovesService.list`, `BranchComparisonService.measureSides`, `ComparisonService.compare`, `SnapshotsService.remove` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:129` |
| `ProgramService.assignOwnership` | 6 | `ProgramService.toRealPath`, `ProgramService.map(…)`, `ProgramService.map(…)`, `ProgramService.flatMap(…)`, `WorkspaceService.toWorkspaceRelative`, `WorkspaceService.resolveOwningProject` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:53` |
| `ProgramService.buildProgram` | 6 | `ProgramService.parseConfiguration`, `ProgramConfigurationError.constructor`, `ProgramService.map(…)`, `CompilerHostService.createHost`, `ProgramService.create`, `ProgramService.readOwnedFilePaths` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:115` |
| `ClassesService.indexProgram` | 6 | `ProgramService.toRealPath`, `ExternalService.isExternal`, `ClassesService.indexMembers`, `ClassesService.readBaseDeclarations`, `ClassesService.append`, `ClassesService.formatDeclarationKey` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:134` |
| `ClassesService.resolveImplementations` | 6 | `ClassesService.indexProgram`, `ClassesService.map(…)`, `ClassesService.collectDerived`, `ClassesService.filter(…)`, `ClassesService.filterAssignable`, `ClassesService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:228` |
| `TracedProjectsService.select` | 6 | `FileFilterService.buildFileFilter`, `ConfigurationService.requireProjectTsconfigPath`, `WorkspaceService.discoverProjects`, `TracedProjectsService.isContainingRoot`, `TracedProjectsService.map(…)`, `TracedProjectsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:77` |
| `SymbolResolutionService.resolveSymbol` | 6 | `SymbolResolutionService.unwrapAlias`, `SymbolResolutionService.every(…)`, `SymbolResolutionService.readBodied`, `SymbolResolutionService.readResolution`, `SymbolResolutionService.find(…)`, `SymbolResolutionService.resolveThroughHierarchy` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:154` |
| `CallidescopeService.loadProjectDeclarations` | 6 | `ConfigurationService.loadProjectConfigurations`, `CallidescopeService.map(…)`, `CallidescopeService.filter(…)`, `CallidescopeService.map(…)`, `ConfigurationService.resolveLimits`, `CallidescopeService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:316` |
| `WorkspaceService.discoverProjects` | 5 | `WorkspaceService.map(…)`, `WorkspaceService.findProjectDirectories`, `WorkspaceService.isExcludedProject`, `ProgramConfigurationError.constructor`, `WorkspaceService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:107` |
| `PackageExportsService.listHeld` | 5 | `PackageExportsService.listModuleExports`, `PackageExportsService.listClassMembers`, `PackageExportsService.listPropertyValues`, `PackageExportsService.listDeclarations`, `PackageExportsService.listWrapped` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:218` |
| `EntriesService.resolve` | 5 | `EntriesService.toRules`, `EntriesService.map(…)`, `EntriesService.classifyEveryCallable`, `EntriesService.rootDeclaredAddresses`, `EntriesService.promoteOrphans` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:360` |
| `ComparisonService.listUpdates` | 5 | `ComparisonService.listCauses`, `ComparisonService.listCountedCauses`, `ComparisonService.flatMap(…)`, `ComparisonService.sort(…)`, `ComparisonService.sort` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:191` |
| `ComparisonService.compare` | 5 | `ComparisonService.readSide`, `ComparisonService.listChanges`, `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.listUpdates` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:330` |
| `SideMeasurementService.measure` | 5 | `SideMeasurementService.readRequest`, `SideMeasurementService.prepare`, `CallidescopeService.measure`, `SideMeasurementService.map(…)`, `SideMeasurementService.describeFailure` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/side-measurement/side-measurement.service.ts:170` |
| `CallableAddressService.resolve` | 4 | `CallableAddressService.parseAddress`, `CallableAddressService.describeInvalidAddress`, `CallableAddressService.findMatches`, `CallableAddressService.toCandidates` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:211` |
| `CallableIdentityService.readMemberName` | 4 | `CallableIdentityService.readNameText`, `CallableIdentityService.readBindingName`, `CallableIdentityService.findBinding`, `CallableIdentityService.describeCallbackArgument` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:187` |
| `TracedProjectsService.isContainingRoot` | 4 | `TracedProjectsService.filter(…)`, `TracedProjectsService.some(…)`, `TracedProjectsService.some(…)`, `ConfigurationService.hasProjectConfiguration` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:40` |
| `DocumentationService.read` | 4 | `DocumentationService.readSymbol`, `DocumentationService.readSummary`, `DocumentationService.filter(…)`, `DocumentationService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/modules/callable-paths/modules/documentation/documentation.service.ts:65` |
| `PackageExportsService.collectProject` | 4 | `PackageExportsService.map(…)`, `PackageExportsService.listExportedFiles`, `PackageExportsService.addCallable`, `PackageExportsService.listHeld` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:69` |
| `PackageExportsService.listClassMembers` | 4 | `PackageExportsService.map(…)`, `PackageExportsService.map(…)`, `PackageExportsService.filter(…)`, `PackageExportsService.readBaseClass` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:120` |
| `PackageExportsService.matchTarget` | 4 | `PackageExportsService.map(…)`, `PackageExportsService.map(…)`, `PackageExportsService.resolveSubpath`, `PackageExportsService.replaceAll(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:326` |
| `CallableGraphService.assemble` | 4 | `CallableGraphService.indexEdges`, `StronglyConnectedComponentsService.condense`, `CallableBreadthService.measure`, `GraphDepthService.measure` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-graph/callable-graph.service.ts:52` |
| `TagsService.isIntrinsicElement` | 4 | `TagsService.getTagSymbol`, `TagsService.resolveSymbol`, `TagsService.some(…)`, `TagsService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/modules/tags/tags.service.ts:48` |
| `TagsService.classifyTag` | 4 | `TagsService.isReactFragment`, `TagsService.isIntrinsicElement`, `TagsService.resolveComponentSymbol`, `TagsService.getTagSymbol` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/modules/tags/tags.service.ts:309` |
| `ComponentGraphService.buildContext` | 4 | `ComponentGraphService.buildComponentGraph`, `StronglyConnectedComponentsService.condense`, `GraphDepthService.measure`, `ComponentGraphService.findCyclicComponents` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-graph/component-graph.service.ts:135` |
| `ComponentTreeService.measureComponentOutput` | 4 | `ComponentTreeService.markLowerBound`, `ComponentTreeService.combineNodes`, `ComponentTreeService.combineFallbackChildren`, `ComponentChildrenService.attachChildren` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:219` |
| `DomTreeService.measureComponentOutput` | 4 | `DomTreeService.markLowerBound`, `DomTreeService.combineNodes`, `DomTreeService.combineFallbackChildren`, `ComponentChildrenService.attachChildren` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:179` |
| `DomTreeService.measureNode` | 4 | `DomTreeService.combineNodes`, `DomTreeService.prependFrame`, `DomTreeService.maximumMetric`, `DomTreeService.measureComponentNode` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:225` |
| `ReactGraphService.measureGroups` | 4 | `ComponentGraphService.buildContext`, `DomGraphService.buildContext`, `ComponentMeasurementService.measureRoot`, `DomMeasurementService.measureRoot` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/react-graph.service.ts:34` |
| `ReportBuilderService.buildStacks` | 4 | `CallablePathsService.prepareText`, `ReportBuilderService.flatMap(…)`, `ReportBuilderService.readDepth`, `CallablePathsService.buildDeepestPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:90` |
| `ReportBuilderService.buildSummary` | 4 | `ReportBuilderService.filter(…)`, `ReportBuilderService.filter(…)`, `ReportBuilderService.reduce(…)`, `ReportBuilderService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:151` |
| `ReportBuilderService.build` | 4 | `ReportBuilderService.buildStacks`, `ReportBuilderService.buildCallableBreadths`, `ReportBuilderService.countReactResultsByProject`, `ReportBuilderService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:234` |
| `CallidescopeService.analyze` | 4 | `ReportBuilderService.build`, `CallidescopeService.filter(…)`, `CallidescopeService.readMaximumDepth`, `CallidescopeService.findFindings` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:87` |
| `AddressLookupService.buildBreadth` | 4 | `AddressLookupService.identifyAddresses`, `CallableBreadthService.describeDirectCalls`, `AddressProblemsError.constructor`, `AddressReportService.renderBreadthReports` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:56` |
| `RunService.render` | 4 | `RunService.joinUnresolvedDescriptions`, `RunService.map(…)`, `OutputJsonService.buildReport`, `RunService.renderMarkdown` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:211` |
| `ComparisonService.flatMap(…)` | 4 | `ComparisonService.toDepth`, `ComparisonService.listFrames`, `ComparisonService.toSorted(…)`, `ComparisonService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:199` |
| `BranchComparisonService.measureSides` | 4 | `SidesService.exchange`, `BranchComparisonService.readSides(…)`, `SidesService.readSides`, `BranchComparisonService.requireProjects` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:56` |
| `BranchComparisonService.requireProjects` | 4 | `BranchComparisonService.filter(…)`, `MissingComparedProjectError.constructor`, `BranchComparisonService.every(…)`, `NothingComparedError.constructor` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:107` |
| `SideMeasurementService.prepare` | 4 | `ConfigurationService.loadConfigurationFile`, `SideMeasurementService.map(…)`, `ConfigurationService.resolveDirectories`, `SideMeasurementService.locateProjects` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/side-measurement/side-measurement.service.ts:114` |
| `CallableAddressService.describeCandidates` | 3 | `CallableAddressService.countCandidatesByLine`, `CallableAddressService.some(…)`, `CallableAddressService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:162` |
| `CallableAddressService.listAddresses` | 3 | `CallableAddressService.toAddress`, `CallableAddressService.map(…)`, `CallableAddressService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:188` |
| `WorkspaceService.findProjectDirectories` | 3 | `WorkspaceService.flatMap(…)`, `WorkspaceService.filter(…)`, `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:45` |
| `ProgramService.buildPrograms` | 3 | `WorkspaceService.walkImportedProjectClosure`, `ProgramService.toSorted(…)`, `ProgramService.assignOwnership` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:254` |
| `CallablesService.collectFromProgram` | 3 | `CallablesService.readOwnedPath`, `WorkspaceService.isTestFile`, `CallablesService.collectFromFile` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:72` |
| `CallStacksService.listCallees` | 3 | `CallStacksService.map(…)`, `CallStacksService.findHolder`, `CallStacksService.isInside` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/call-stacks/call-stacks.service.ts:60` |
| `PackageExportsService.listSubpaths` | 3 | `PackageExportsService.some(…)`, `PackageExportsService.map(…)`, `PackageExportsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:275` |
| `PackageExportsService.readBaseClass` | 3 | `PackageExportsService.find(…)`, `PackageExportsService.find(…)`, `PackageExportsService.listDeclarations` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:372` |
| `EntriesService.classify` | 3 | `EntriesService.hasConfiguredDecorator`, `EntriesService.isCommandRunnerMethod`, `EntriesService.isBootstrapFunction` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:59` |
| `EntriesService.classifyEveryCallable` | 3 | `PackageExportsService.collect`, `EntriesService.classify`, `EntriesService.readRules` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:93` |
| `StronglyConnectedComponentsService.condense` | 3 | `StronglyConnectedComponentsService.openNode`, `StronglyConnectedComponentsService.step`, `StronglyConnectedComponentsService.buildSuccessors` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/strongly-connected-components/strongly-connected-components.service.ts:177` |
| `TagsService.isReactFragment` | 3 | `TagsService.resolveSymbol`, `TagsService.getTagSymbol`, `TagsService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/modules/tags/tags.service.ts:92` |
| `TagsService.resolveComponentExpression` | 3 | `TagsService.readReactWrapper`, `TagsService.resolveLazyComponent`, `TagsService.resolveComponentSymbol` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/modules/tags/tags.service.ts:130` |
| `TagsService.resolveComponentSymbol` | 3 | `TagsService.resolveSymbol`, `TagsService.isNodeModuleDeclaration`, `TagsService.unwrapComponent` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/modules/tags/tags.service.ts:177` |
| `TagsService.unwrapComponent` | 3 | `TagsService.readReactWrapper`, `TagsService.resolveLazyComponent`, `TagsService.resolveComponentExpression` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/modules/tags/tags.service.ts:263` |
| `ComponentTemplatesService.readJsxFrame` | 3 | `ComponentTemplatesService.isJsxNode`, `ComponentTemplatesService.readReactNode`, `ComponentTemplatesService.isChildrenExpression` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:271` |
| `EdgesService.collectCallbackEdges` | 3 | `EdgesService.map(…)`, `EdgesService.filter(…)`, `EdgesService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:149` |
| `ComponentTreeService.combineFallbackChildren` | 3 | `ComponentTreeService.combineNodes`, `ComponentTreeService.markLowerBound`, `ComponentTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:58` |
| `ComponentTreeService.combineNodes` | 3 | `ComponentTreeService.emptySummary`, `ComponentTreeService.measureNode`, `ComponentTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:92` |
| `ComponentTreeService.measureComponentNode` | 3 | `ComponentTreeService.componentLeaf`, `ComponentTreeService.measureComponent`, `ComponentTreeService.prependFrame` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:180` |
| `ComponentTreeService.measureNode` | 3 | `ComponentTreeService.combineNodes`, `ComponentTreeService.prependFrame`, `ComponentTreeService.measureComponentNode` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:265` |
| `DomTreeService.combineFallbackChildren` | 3 | `DomTreeService.combineNodes`, `DomTreeService.markLowerBound`, `DomTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:31` |
| `DomTreeService.combineNodes` | 3 | `DomTreeService.emptySummary`, `DomTreeService.measureNode`, `DomTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:66` |
| `DomTreeService.measureComponentNode` | 3 | `DomTreeService.opaqueLeaf`, `DomTreeService.measureComponent`, `DomTreeService.prependFrame` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:142` |
| `ReportBuilderService.map(…)` | 3 | `ReportBuilderService.toSorted(…)`, `ReportBuilderService.toSorted(…)`, `ReportBuilderService.buildSummary` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:242` |
| `CallidescopeService.discoverPrograms` | 3 | `TracedProjectsService.select`, `ProgramService.buildPrograms`, `CallidescopeService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:272` |
| `AddressLookupService.buildDepth` | 3 | `AddressReportService.renderDepthReports`, `AddressLookupService.map(…)`, `AddressLookupService.identifyAddresses` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:98` |
| `AddressLookupService.identifyAddresses` | 3 | `AddressLookupService.resolve`, `AddressLookupService.describeProblem`, `AddressProblemsError.constructor` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:127` |
| `AddressLookupService.locate` | 3 | `ConfigurationService.prepareLookup`, `readRejection`, `CallidescopeService.locate` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:215` |
| `RunService.plan` | 3 | `ConfigurationService.loadConfigurationFile`, `ConfigurationService.resolveDirectories`, `RunService.rejectRefusal` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:168` |
| `ComparisonService.findCause` | 3 | `ComparisonService.findLast(…)`, `ComparisonService.toSorted(…)`, `ComparisonService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:37` |
| `ComparisonService.listChanges` | 3 | `ComparisonService.flatMap(…)`, `ComparisonService.sort(…)`, `ComparisonService.sort` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:104` |
| `ComparisonService.flatMap(…)` | 3 | `ComparisonService.roots`, `ComparisonService.toDepth`, `ComparisonService.listFrames` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:109` |
| `ComparisonService.listCountedCauses` | 3 | `ComparisonService.flatMap(…)`, `ComparisonService.toSorted(…)`, `ComparisonService.moves` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:142` |
| `CallableAddressService.parseAddress` | 2 | `CallableAddressService.parseSymbolPath`, `CallableAddressService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:82` |
| `WorkspaceService.walkImportedProjectClosure` | 2 | `WorkspaceService.resolveOwningProject`, `WorkspaceService.isClosureDestination` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:234` |
| `FileFilterService.isExcludedByOwningProject` | 2 | `WorkspaceService.resolveOwningProject`, `FileFilterService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:49` |
| `CompilerHostService.createHost` | 2 | `CompilerHostService.resolveModuleCache`, `CompilerHostService.memoize` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/compiler-host.service.ts:99` |
| `ProgramService.flatMap(…)` | 2 | `ProgramService.readOwnedFilePaths`, `ProgramService.parseConfiguration` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:75` |
| `ProgramService.withChecker` | 2 | `ProgramService.open`, `ProgramService.release` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:172` |
| `ProgramService.readPulledInPaths` | 2 | `ProgramService.toRealPath`, `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:223` |
| `ProgramService.resolveProjectFiles` | 2 | `ProgramService.buildProgram`, `ProgramService.readPulledInPaths` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:262` |
| `CallableIdentityService.isNamed` | 2 | `CallableIdentityService.readBindingName`, `CallableIdentityService.findBinding` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:115` |
| `CallableIdentityService.readDisplayName` | 2 | `CallableIdentityService.readMemberName`, `CallableIdentityService.readEnclosingTypeName` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:125` |
| `CallableIdentityService.readKind` | 2 | `CallableIdentityService.readBoundKind`, `CallableIdentityService.findBinding` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:146` |
| `CallablesService.visit` | 2 | `CallablesService.isCallableDeclaration`, `CallablesService.describe` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:49` |
| `CallablesService.readOwnedPath` | 2 | `ProgramService.toRealPath`, `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:161` |
| `ClassesService.collectDerived` | 2 | `ClassesService.formatDeclarationKey`, `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:61` |
| `ClassesService.readBaseDeclarations` | 2 | `ClassesService.flatMap(…)`, `ClassesService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:179` |
| `ClassesService.readMemberDeclarations` | 2 | `ClassesService.filter(…)`, `ClassesService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:203` |
| `ClassesService.map(…)` | 2 | `ClassesService.formatDeclarationKey`, `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:239` |
| `TracedProjectsService.tracesRoot` | 2 | `TracedProjectsService.some(…)`, `TracedProjectsService.select` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:123` |
| `CallablePathsService.withChecker(…)` | 2 | `DocumentationService.read`, `SignaturesService.read` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:67` |
| `CallablePathsService.buildDeepestPath` | 2 | `CallablePathsService.map(…)`, `CallablePathsService.listDeepestPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:84` |
| `CallStacksService.map(…)` | 2 | `CallStacksService.flatMap(…)`, `CallablePathsService.listDeepestPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/call-stacks/call-stacks.service.ts:131` |
| `PackageExportsService.addCallable` | 2 | `WorkspaceService.toWorkspaceRelative`, `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:52` |
| `PackageExportsService.resolveSubpath` | 2 | `PackageExportsService.toSorted(…)`, `PackageExportsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:408` |
| `PackageExportsService.collect` | 2 | `PackageExportsService.map(…)`, `PackageExportsService.withChecker(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:435` |
| `EntriesService.hasConfiguredDecorator` | 2 | `EntriesService.some(…)`, `EntriesService.readDecoratorNames` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:113` |
| `EntriesService.promoteOrphans` | 2 | `EntriesService.some(…)`, `EntriesService.readRules` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:162` |
| `EntriesService.resolveAddress` | 2 | `EntriesService.resolveIn`, `EntriesService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:232` |
| `EntriesService.rootDeclaredAddress` | 2 | `EntriesService.resolveAddress`, `EntriesService.renameAddress` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:279` |
| `EntriesService.rootDeclaredAddresses` | 2 | `EntriesService.listDeclaringConfigurations`, `EntriesService.rootDeclaredAddress` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:319` |
| `GraphDepthService.measure` | 2 | `GraphDepthService.combine`, `GraphDepthService.hasUnresolved` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/graph-depth/graph-depth.service.ts:93` |
| `StronglyConnectedComponentsService.finishFrame` | 2 | `StronglyConnectedComponentsService.closeNode`, `StronglyConnectedComponentsService.liftLowLink` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/strongly-connected-components/strongly-connected-components.service.ts:57` |
| `StronglyConnectedComponentsService.step` | 2 | `StronglyConnectedComponentsService.finishFrame`, `StronglyConnectedComponentsService.visitSuccessor` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/strongly-connected-components/strongly-connected-components.service.ts:104` |
| `StronglyConnectedComponentsService.visitSuccessor` | 2 | `StronglyConnectedComponentsService.openNode`, `StronglyConnectedComponentsService.liftLowLink` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/strongly-connected-components/strongly-connected-components.service.ts:127` |
| `CallableGraphService.indexEdges` | 2 | `CallableGraphService.append`, `CallableGraphService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-graph/callable-graph.service.ts:79` |
| `TagsService.readReactWrapper` | 2 | `TagsService.resolveSymbol`, `TagsService.isReactDeclaration` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/modules/tags/tags.service.ts:110` |
| `ComponentTemplatesService.appendChildren` | 2 | `ComponentTemplatesService.isLogicalOperator`, `ComponentTemplatesService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:40` |
| `ComponentTemplatesService.hasJsx` | 2 | `ComponentTemplatesService.isJsxNode`, `ComponentTemplatesService.forEachChild(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:101` |
| `ComponentTemplatesService.isChildrenExpression` | 2 | `ComponentTemplatesService.isChildrenIdentifier`, `ComponentTemplatesService.isReactChildrenExpression` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:111` |
| `ComponentTemplatesService.isChildrenIdentifier` | 2 | `ComponentTemplatesService.isNameOrTagName`, `ComponentTemplatesService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:132` |
| `ComponentTemplatesService.isReactChildBranchExpression` | 2 | `ComponentTemplatesService.readReactBranchExpression`, `ComponentTemplatesService.isReactJsxExpression` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:209` |
| `ComponentTemplatesService.isReactChildrenExpression` | 2 | `ComponentTemplatesService.isReactJsxExpression`, `ComponentTemplatesService.isReactChildBranchExpression` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:239` |
| `ComponentTemplatesService.readReactNode` | 2 | `TagsService.classifyTag`, `ComponentTemplatesService.resolveTargetId` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:328` |
| `ComponentTemplatesService.resolveCallableDeclaration` | 2 | `ComponentTemplatesService.resolveClassComponent`, `ComponentTemplatesService.resolveVariableCallable` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:372` |
| `ComponentTemplatesService.resolveTargetId` | 2 | `ComponentTemplatesService.resolveCallableDeclaration`, `CallableIdentityService.buildId` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:400` |
| `ComponentTemplatesService.collectTemplate` | 2 | `ComponentTemplatesService.readJsxFrame`, `ComponentTemplatesService.appendChildren` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:454` |
| `CallSitesService.visit` | 2 | `CallSitesService.isNestedBody`, `CallSitesService.readFunctionArguments` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/call-sites/call-sites.service.ts:61` |
| `SymbolResolutionService.resolveThroughHierarchy` | 2 | `SymbolResolutionService.readOwner`, `ClassesService.resolveImplementations` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:205` |
| `SymbolResolutionService.resolve` | 2 | `SymbolResolutionService.readCalleeName`, `SymbolResolutionService.resolveSymbol` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:256` |
| `EdgesService.readLocation` | 2 | `WorkspaceService.toWorkspaceRelative`, `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:194` |
| `EdgesService.resolveCallableId` | 2 | `WorkspaceService.toWorkspaceRelative`, `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:217` |
| `EdgesService.resolveSite` | 2 | `SymbolResolutionService.resolveConstructor`, `SymbolResolutionService.resolve` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:241` |
| `EdgesService.build` | 2 | `CallSitesService.collect`, `EdgesService.buildSiteEdges` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:264` |
| `ComponentGraphService.buildComponentGraph` | 2 | `ComponentGraphService.collect`, `ComponentGraphService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-graph/component-graph.service.ts:46` |
| `ComponentTreeService.measureComponent` | 2 | `ComponentTreeService.measureComponentOutput`, `ComponentTreeService.buildComponentSummary` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:320` |
| `ComponentMeasurementService.measureComponents` | 2 | `ComponentGraphService.buildContext`, `ComponentMeasurementService.measureRoot` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service.ts:75` |
| `ComponentMeasurementService.measureRoot` | 2 | `ComponentTreeService.measureComponent`, `ComponentMeasurementService.toFindings` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service.ts:96` |
| `DomGraphService.buildGraph` | 2 | `DomGraphService.collect`, `DomGraphService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-graph/dom-graph.service.ts:43` |
| `DomGraphService.buildContext` | 2 | `DomGraphService.buildGraph`, `StronglyConnectedComponentsService.condense` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-graph/dom-graph.service.ts:89` |
| `DomTreeService.measureComponent` | 2 | `DomTreeService.measureComponentOutput`, `DomTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:317` |
| `DomMeasurementService.measureDom` | 2 | `DomGraphService.buildContext`, `DomMeasurementService.measureRoot` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service.ts:88` |
| `DomMeasurementService.measureRoot` | 2 | `DomTreeService.measureComponent`, `DomMeasurementService.toFindings` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service.ts:109` |
| `GraphService.assembleCallables` | 2 | `CallableGraphService.assemble`, `EdgesService.build` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/graph.service.ts:40` |
| `GraphService.measureReactCollection` | 2 | `ComponentTemplatesService.collectTemplate`, `ReactGraphService.measureGroups` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/graph.service.ts:69` |
| `ReportBuilderService.buildCallableBreadths` | 2 | `ReportBuilderService.flatMap(…)`, `ReportBuilderService.withChecker(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:40` |
| `ReportBuilderService.flatMap(…)` | 2 | `ReportBuilderService.map(…)`, `CallablePathsService.listDeepestPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:98` |
| `CallidescopeService.findFindings` | 2 | `ProjectReportsService.findDeepStacks`, `ProjectReportsService.findWideCallables` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:302` |
| `CallidescopeService.locate` | 2 | `CallidescopeService.discoverCallables`, `GraphService.assembleCallables` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:385` |
| `CallableDepthService.toStack` | 2 | `CallablePathsService.buildFrame`, `CallableDepthService.isLowerBound` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/callable-depth.service.ts:102` |
| `CallableDepthService.buildDownwardStacks` | 2 | `CallableDepthService.traverse`, `CallableDepthService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/callable-depth.service.ts:167` |
| `CallableDepthService.buildUpwardStacks` | 2 | `CallableDepthService.traverse`, `CallableDepthService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/callable-depth.service.ts:190` |
| `AddressLookupService.map(…)` | 2 | `CallableDepthService.buildDownwardStacks`, `CallableDepthService.buildUpwardStacks` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:106` |
| `AddressLookupService.renderBreadth` | 2 | `AddressLookupService.rejectProblems(…)`, `AddressLookupService.rejectProblems` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:264` |
| `AddressLookupService.renderDepth` | 2 | `AddressLookupService.rejectProblems(…)`, `AddressLookupService.rejectProblems` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:275` |
| `RunService.prepareRun` | 2 | `ConfigurationService.resolveFormatOption`, `ConfigurationService.prepareRun` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:103` |
| `RunService.prepare` | 2 | `RunService.prepareRun`, `RunService.rejectRefusal` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:198` |
| `RunService.sync` | 2 | `ConfigurationService.touchesFiles`, `WriteDestinationsService.syncDestinations` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:278` |
| `ComparisonService.listCauses` | 2 | `ComparisonService.roots`, `ComparisonService.findCause` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:71` |
| `ComparisonService.listFrames` | 2 | `ComparisonService.find(…)`, `ComparisonService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:173` |
| `ComparisonService.readSide` | 2 | `ComparisonService.map(…)`, `ComparisonService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:257` |
| `SideMeasurementService.locateProjects` | 2 | `SideMeasurementService.isProject`, `ProjectMovesService.findFolderBefore` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/side-measurement/side-measurement.service.ts:82` |
| `CallableAddressService.toCandidates` | 1 | `CallableAddressService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:134` |
| `CallableAddressService.map(…)` | 1 | `CallableAddressService.toAddress` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:199` |
| `WorkspaceService.filter(…)` | 1 | `WorkspaceService.isSkippedFolder` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:51` |
| `WorkspaceService.flatMap(…)` | 1 | `WorkspaceService.findProjectDirectories` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:54` |
| `WorkspaceService.isExcludedProject` | 1 | `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:85` |
| `WorkspaceService.map(…)` | 1 | `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:110` |
| `WorkspaceService.isTestFile` | 1 | `WorkspaceService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:182` |
| `WorkspaceService.resolveOwningProject` | 1 | `WorkspaceService.isContainedByRoot` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:195` |
| `FileFilterService.some(…)` | 1 | `FileFilterService.matchesGlob` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:74` |
| `FileFilterService.listIgnoredFiles` | 1 | `ExecutionService.readEnvironmentWithout` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:81` |
| `FileFilterService.buildFileFilter` | 1 | `FileFilterService.listIgnoredFiles` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:134` |
| `FileFilterService.isExcluded` | 1 | `FileFilterService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:158` |
| `FileFilterService.some(…)` | 1 | `FileFilterService.matchesGlob` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:160` |
| `FileFilterService.isExcluded` | 1 | `FileFilterService.isExcludedByOwningProject` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:176` |
| `CompilerHostService.resolveModuleCache` | 1 | `CompilerHostService.createModuleResolutionCache(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/compiler-host.service.ts:63` |
| `ProgramService.open` | 1 | `ProgramService.create` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:147` |
| `ProgramService.get checker` | 1 | `ProgramService.open` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:161` |
| `ProgramService.get program` | 1 | `ProgramService.open` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:167` |
| `ProgramService.parseConfiguration` | 1 | `ProgramService.readJsonConfigFile(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:194` |
| `ProgramService.readOwnedFilePaths` | 1 | `ProgramService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:213` |
| `ProgramService.map(…)` | 1 | `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:215` |
| `CallableIdentityService.readBindingName` | 1 | `CallableIdentityService.readNameText` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:62` |
| `CallableIdentityService.readEnclosingTypeName` | 1 | `CallableIdentityService.findAncestor(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:133` |
| `CallablesService.collect` | 1 | `CallablesService.collectFromProgram` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:185` |
| `ExternalService.isExternal` | 1 | `ExternalService.computeVerdict` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/modules/external/external.service.ts:59` |
| `ClassesService.filterAssignable` | 1 | `ClassesService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:87` |
| `ClassesService.indexMembers` | 1 | `ClassesService.append` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:122` |
| `ClassesService.flatMap(…)` | 1 | `ClassesService.readMemberDeclarations` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:268` |
| `TracedProjectsService.searchesFolder` | 1 | `TracedProjectsService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:62` |
| `TracedProjectsService.some(…)` | 1 | `WorkspaceService.isSkippedFolder` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/modules/traced-projects/traced-projects.service.ts:70` |
| `SignaturesService.read` | 1 | `SignaturesService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/signatures/signatures.service.ts:63` |
| `SignaturesService.map(…)` | 1 | `SignaturesService.readParameter` | `projects/ic-suite/callidescope/callidescope-core/src/modules/signatures/signatures.service.ts:73` |
| `CallablePathsService.orderMembers` | 1 | `CallablePathsService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:42` |
| `CallablePathsService.readText` | 1 | `CallablePathsService.withChecker(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:58` |
| `CallablePathsService.map(…)` | 1 | `CallablePathsService.buildFrame` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:90` |
| `CallablePathsService.buildFrame` | 1 | `CallablePathsService.readText` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:99` |
| `CallablePathsService.listDeepestPath` | 1 | `CallablePathsService.orderMembers` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:119` |
| `CallablePathsService.prepareText` | 1 | `CallablePathsService.readText` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:159` |
| `CallStacksService.filter(…)` | 1 | `CallableIdentityService.isNamed` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/call-stacks/call-stacks.service.ts:116` |
| `CallStacksService.map(…)` | 1 | `CallStacksService.toRow` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/call-stacks/call-stacks.service.ts:125` |
| `PackageExportsService.isOffered` | 1 | `PackageExportsService.isHidden` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:107` |
| `PackageExportsService.map(…)` | 1 | `PackageExportsService.readMemberKey` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:133` |
| `PackageExportsService.filter(…)` | 1 | `PackageExportsService.isOffered` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:137` |
| `PackageExportsService.flatMap(…)` | 1 | `PackageExportsService.matchTarget` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:192` |
| `PackageExportsService.listModuleExports` | 1 | `PackageExportsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:240` |
| `PackageExportsService.flatMap(…)` | 1 | `PackageExportsService.listDeclarations` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:252` |
| `PackageExportsService.listPropertyValues` | 1 | `PackageExportsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:256` |
| `PackageExportsService.flatMap(…)` | 1 | `PackageExportsService.listDeclarations` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:260` |
| `PackageExportsService.map(…)` | 1 | `PackageExportsService.listTargets` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:287` |
| `PackageExportsService.listTargets` | 1 | `PackageExportsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:295` |
| `PackageExportsService.flatMap(…)` | 1 | `PackageExportsService.listTargets` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:301` |
| `PackageExportsService.readManifest` | 1 | `PackageManifestError.constructor` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:389` |
| `PackageExportsService.withChecker(…)` | 1 | `PackageExportsService.collectProject` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/modules/package-exports/package-exports.service.ts:444` |
| `EntriesService.isCommandRunnerMethod` | 1 | `EntriesService.hasConfiguredDecorator` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:131` |
| `EntriesService.readDecoratorNames` | 1 | `EntriesService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:185` |
| `EntriesService.resolveIn` | 1 | `CallableAddressService.resolve` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:240` |
| `EntriesService.map(…)` | 1 | `EntriesService.toRules` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:374` |
| `CallableBreadthService.describeDirectCalls` | 1 | `CallableBreadthService.toReferences` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-breadth/callable-breadth.service.ts:59` |
| `GraphDepthService.combine` | 1 | `GraphDepthService.foldSuccessors` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/graph-depth/graph-depth.service.ts:29` |
| `GraphDepthService.hasUnresolved` | 1 | `GraphDepthService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/graph-depth/graph-depth.service.ts:81` |
| `StronglyConnectedComponentsService.buildSuccessors` | 1 | `StronglyConnectedComponentsService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/strongly-connected-components/strongly-connected-components.service.ts:148` |
| `StronglyConnectedComponentsService.map(…)` | 1 | `StronglyConnectedComponentsService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/strongly-connected-components/strongly-connected-components.service.ts:153` |
| `TagsService.getTagSymbol` | 1 | `TagsService.find(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/modules/tags/tags.service.ts:28` |
| `TagsService.some(…)` | 1 | `TagsService.isReactDeclaration` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/modules/tags/tags.service.ts:103` |
| `TagsService.resolveLazyComponent` | 1 | `TagsService.resolveComponentSymbol` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/modules/tags/tags.service.ts:217` |
| `ComponentTemplatesService.some(…)` | 1 | `ComponentTemplatesService.hasJsx` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:53` |
| `ComponentTemplatesService.forEachChild(…)` | 1 | `ComponentTemplatesService.hasJsx` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:104` |
| `ComponentTemplatesService.some(…)` | 1 | `ComponentTemplatesService.isComponentChildrenDeclaration` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:147` |
| `ComponentTemplatesService.readReactBranchExpression` | 1 | `ComponentTemplatesService.isLogicalOperator` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:304` |
| `ComponentTemplatesService.resolveClassComponent` | 1 | `ComponentTemplatesService.find(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:387` |
| `ComponentTemplatesService.resolveVariableCallable` | 1 | `ComponentTemplatesService.resolveClassComponent` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service.ts:432` |
| `CallSitesService.readFunctionArguments` | 1 | `CallSitesService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/call-sites/call-sites.service.ts:41` |
| `CallSitesService.collect` | 1 | `CallSitesService.visit` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/call-sites/call-sites.service.ts:53` |
| `SymbolResolutionService.readBodied` | 1 | `SymbolResolutionService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:83` |
| `SymbolResolutionService.filter(…)` | 1 | `SymbolResolutionService.isBodyCarrying` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:86` |
| `SymbolResolutionService.every(…)` | 1 | `ExternalService.isExternal` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:170` |
| `SymbolResolutionService.find(…)` | 1 | `SymbolResolutionService.isAbstractMember` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:190` |
| `EdgesService.filter(…)` | 1 | `ExternalService.isExternal` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:73` |
| `EdgesService.map(…)` | 1 | `EdgesService.resolveCallableId` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:76` |
| `EdgesService.filter(…)` | 1 | `EdgesService.canTrace` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:84` |
| `EdgesService.filter(…)` | 1 | `EdgesService.isExcludedCallee` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:92` |
| `EdgesService.canTrace` | 1 | `WorkspaceService.isClosureDestination` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:133` |
| `EdgesService.map(…)` | 1 | `EdgesService.resolveCallableId` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:156` |
| `EdgesService.map(…)` | 1 | `EdgesService.readLocation` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:164` |
| `EdgesService.isExcludedCallee` | 1 | `EdgesService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/edges/edges.service.ts:180` |
| `ComponentGraphService.collect` | 1 | `ComponentGraphService.addEdge` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-graph/component-graph.service.ts:54` |
| `ComponentChildrenService.attachChildren` | 1 | `ComponentChildrenService.findSlotPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-children/component-children.service.ts:68` |
| `ComponentTreeService.buildComponentSummary` | 1 | `ComponentTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:31` |
| `DomGraphService.collect` | 1 | `DomGraphService.addEdge` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-graph/dom-graph.service.ts:49` |
| `DomTreeService.prependFrame` | 1 | `DomTreeService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:296` |
| `DomMeasurementService.toFindings` | 1 | `DomMeasurementService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service.ts:38` |
| `GraphService.measureReact` | 1 | `ReactGraphService.measureGroups` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/graph.service.ts:55` |
| `ReportBuilderService.withChecker(…)` | 1 | `SignaturesService.read` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:76` |
| `ReportBuilderService.filter(…)` | 1 | `ReportBuilderService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:168` |
| `CallidescopeService.buildReactRootGroups` | 1 | `CallidescopeService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:148` |
| `CallidescopeService.flatMap(…)` | 1 | `CallidescopeService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:168` |
| `CallidescopeService.configureExternal` | 1 | `ExternalService.configure` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:191` |
| `CallidescopeService.readMaximumDepth` | 1 | `CallidescopeService.reduce(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:373` |
| `CallableDepthService.isLowerBound` | 1 | `CallableDepthService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/callable-depth.service.ts:68` |
| `CallableDepthService.step` | 1 | `CallableDepthService.follow` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/callable-depth.service.ts:76` |
| `CallableDepthService.traverse` | 1 | `CallableDepthService.step` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/callable-depth.service.ts:138` |
| `CallableDepthService.map(…)` | 1 | `CallableDepthService.toStack` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/callable-depth.service.ts:177` |
| `CallableDepthService.map(…)` | 1 | `CallableDepthService.toStack` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/modules/callable-depth/callable-depth.service.ts:200` |
| `AddressLookupService.describeProblem` | 1 | `CallableAddressService.describeCandidates` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:178` |
| `AddressLookupService.listAddresses` | 1 | `CallableAddressService.listAddresses` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:205` |
| `AddressLookupService.rejectProblems(…)` | 1 | `AddressLookupService.buildBreadth` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:268` |
| `AddressLookupService.rejectProblems(…)` | 1 | `AddressLookupService.buildDepth` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:279` |
| `AddressLookupService.resolve` | 1 | `CallableAddressService.resolve` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:283` |
| `LimitsService.toProjectRows` | 1 | `LimitsService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:41` |
| `LimitsService.map(…)` | 1 | `LimitsService.toRow` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:46` |
| `LimitsService.toWorkspaceRows` | 1 | `LimitsService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:72` |
| `LimitsService.map(…)` | 1 | `LimitsService.toRow` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:76` |
| `LimitsService.flatMap(…)` | 1 | `LimitsService.toProjectRows` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:142` |
| `RunService.describeUnresolvedAddress` | 1 | `CallableAddressService.describeCandidates` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:64` |
| `RunService.joinUnresolvedDescriptions` | 1 | `RunService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:88` |
| `RunService.rejectRefusal` | 1 | `readRejection` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:149` |
| `RunService.map(…)` | 1 | `RunService.describeUnresolvedAddress` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:223` |
| `RunService.renderMarkdown` | 1 | `MarkdownReportService.renderRun` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:257` |
| `ComparisonService.findLast(…)` | 1 | `ComparisonService.moved` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:47` |
| `ComparisonService.filter(…)` | 1 | `ComparisonService.moved` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:61` |
| `ComparisonService.toSorted(…)` | 1 | `ComparisonService.rankWider` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:63` |
| `ComparisonService.flatMap(…)` | 1 | `ComparisonService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:154` |
| `ComparisonService.sort(…)` | 1 | `ComparisonService.measureUpdate` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:245` |
| `ComparisonService.map(…)` | 1 | `ComparisonService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:282` |
| `ComparisonService.sort` | 1 | `ComparisonService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/comparison.service.ts:310` |
| `BranchComparisonService.requestFor` | 1 | `BranchComparisonService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:75` |
| `SideMeasurementService.describeFailure` | 1 | `SideMeasurementService.reduce(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/side-measurement/side-measurement.service.ts:43` |
| `SideMeasurementService.holdsProject` | 1 | `TracedProjectsService.tracesRoot` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/side-measurement/side-measurement.service.ts:56` |
| `SideMeasurementService.isProject` | 1 | `SideMeasurementService.holdsProject` | `projects/ic-suite/callidescope/callidescope-core/src/modules/comparison/modules/side-measurement/side-measurement.service.ts:88` |

</details>
<!-- callidescope:end -->
