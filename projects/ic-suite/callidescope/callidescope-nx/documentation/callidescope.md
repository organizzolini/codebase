<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 151 |
| Files | 52 |
| Calls traced | 207 |
| Call stacks | 12 |
| Deepest stack | 17 |
| Stacks through recursion | 0 |
| Unfollowable calls | 6 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `breadthExecutor`** — depth ≥ 17 · exported

```text
🚀 breadthExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/callidescope/callidescope-nx/src/executors/breadth/executor.ts:11]
   ↳ Prints each named callable's direct callers and callees, resolved within the target's Nx scope.
  └─> AddressService.runExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:87]
     ↳ Runs the address lookup for the `depth` or `breadth` executor, which differ only in one call.
    └─> AddressService.runDepth(args: LookupArguments): Promise<LookupResult> [projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:80]
       ↳ Prints every call stack above and below each callable.
      └─> AddressService.lookup(…): Promise<LookupResult> [projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:43]
         ↳ Traces the selection, then renders every address against it.
        └─> AddressLookupService.locate(…): Promise<LocateResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:215]
           ↳ Loads the configuration and traces the workspace, matching nothing yet.
          └─> CallidescopeService.locate(args: MeasureArguments): Promise<LocateOutcome> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:374]
             ↳ Collects and assembles the graph without the full analysis, for `depth` and `breadth`.
            └─> GraphService.assembleCallables(args: AssembleCallableGraphArguments): AssembledCallableGraph [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/graph.service.ts:39]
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
                              └─> ExternalService.isExternal(sourceFile: ts.SourceFile): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/modules/external/external.service.ts:53]
                                 ↳ True when a declaration's file is not part of the traced code.
                                └─> ExternalService.computeVerdict(sourceFile: ts.SourceFile): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/modules/external/external.service.ts:29]
                                   ↳ Works out whether a file is outside the traced set.
```

**2. `depthExecutor`** — depth ≥ 17 · exported

```text
🚀 depthExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/callidescope/callidescope-nx/src/executors/depth/executor.ts:11]
   ↳ Prints every call stack above and below each named callable, resolved within the target's Nx scope.
  └─> AddressService.runExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:87]
     ↳ Runs the address lookup for the `depth` or `breadth` executor, which differ only in one call.
    └─> AddressService.runDepth(args: LookupArguments): Promise<LookupResult> [projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:80]
       ↳ Prints every call stack above and below each callable.
      └─> AddressService.lookup(…): Promise<LookupResult> [projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:43]
         ↳ Traces the selection, then renders every address against it.
        └─> AddressLookupService.locate(…): Promise<LocateResult> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:215]
           ↳ Loads the configuration and traces the workspace, matching nothing yet.
          └─> CallidescopeService.locate(args: MeasureArguments): Promise<LocateOutcome> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:374]
             ↳ Collects and assembles the graph without the full analysis, for `depth` and `breadth`.
            └─> GraphService.assembleCallables(args: AssembleCallableGraphArguments): AssembledCallableGraph [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/graph/graph.service.ts:39]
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
                              └─> ExternalService.isExternal(sourceFile: ts.SourceFile): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/modules/external/external.service.ts:53]
                                 ↳ True when a declaration's file is not part of the traced code.
                                └─> ExternalService.computeVerdict(sourceFile: ts.SourceFile): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/classes/modules/external/external.service.ts:29]
                                   ↳ Works out whether a file is outside the traced set.
```

**3. `measureBatchExecutor`** — depth ≥ 17 · exported

```text
🚀 measureBatchExecutor(…): Promise<Record<string, MeasureBatchTaskResult>> [projects/ic-suite/callidescope/callidescope-nx/src/executors/measure/batch-executor.ts:28]
   ↳ Checks every task Nx batched from one shared trace, judging each task by its own project's findings.
  └─> writeTasks(…): Promise<Record<string, MeasureBatchTaskResult>> [projects/ic-suite/callidescope/callidescope-nx/src/executors/measure/batch-executor.ts:160]
     ↳ Writes one task at a time, since each traces and writes files, failing each alone.
    └─> MeasureTaskService.publishReports(…): Promise<MeasureBatchTaskResult> [projects/ic-suite/callidescope/callidescope-nx/src/modules/measure-task/measure-task.service.ts:69]
       ↳ Writes one task's reports: every project's for the workspace's own target, unless projects are named.
      └─> PublishService.publish(args: PublishArguments): Promise<RunTraceResult> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/publish/publish.service.ts:85]
         ↳ Writes the reports and returns what was found.
        └─> RunService.sync(args: TracedRunArguments): readonly string[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:278]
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
<summary>9 more call stacks</summary>

**4. `measureExecutor`** — depth ≥ 17 · exported

```text
🚀 measureExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/callidescope/callidescope-nx/src/executors/measure/executor.ts:11]
   ↳ Fails one project's task when its call stacks break their limits, or writes its reports.
  └─> MeasureTaskService.runExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/callidescope/callidescope-nx/src/modules/measure-task/measure-task.service.ts:110]
     ↳ Fails a run whose call stacks break their limits, or writes its reports.
    └─> MeasureTaskService.publishReports(…): Promise<MeasureBatchTaskResult> [projects/ic-suite/callidescope/callidescope-nx/src/modules/measure-task/measure-task.service.ts:69]
       ↳ Writes one task's reports: every project's for the workspace's own target, unless projects are named.
      └─> PublishService.publish(args: PublishArguments): Promise<RunTraceResult> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/publish/publish.service.ts:85]
         ↳ Writes the reports and returns what was found.
        └─> RunService.sync(args: TracedRunArguments): readonly string[] [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:278]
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

**5. `compareExecutor`** — depth ≥ 15 · exported

```text
🚀 compareExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/callidescope/callidescope-nx/src/executors/compare/executor.ts:11]
   ↳ Reports how the call stacks changed since a base ref, of one project or of every affected one.
  └─> CompareTaskService.runExecutor(args: CompareTaskArguments): Promise<{ success: boolean; }> [projects/ic-suite/callidescope/callidescope-nx/src/modules/compare-task/compare-task.service.ts:106]
     ↳ Reports the comparison of one `compare` run. It passes whatever changed.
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

**6. `anonymous`** — depth ≥ 13 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/callidescope/callidescope-nx/src/index.ts:25]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:206]
     ↳ Infers targets onto every Nx project holding a `projectTsconfigPath`, and onto the workspace configuration's project.
    └─> InferredProjectsService.read(args: ReadInferredProjectsArguments): InferredProject[] [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/inferred-projects/inferred-projects.service.ts:136]
       ↳ Each project this plugin has a target for, and what it may be asked of.
      └─> InferredProjectsService.map(…)(…): { holdsProgram: boolean; isCovered: boolean; isWorkspace: boolean; root: string; } [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/inferred-projects/inferred-projects.service.ts:148]
        └─> InferredProjectsService.coversProject(…): boolean [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/inferred-projects/inferred-projects.service.ts:93]
           ↳ Whether the workspace configuration has a run trace a project holding a program.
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

**7. `ProjectsService.resolveDirectories`** — depth 4 · exported

```text
🚀 ProjectsService.resolveDirectories(…): ResolvedProjectDirectories [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:127]
   ↳ Resolves project names and tags to workspace-relative roots, merging them and collecting unknown names rather than…
  └─> ProjectsService.resolveProjectNames(…): ResolvedProjectSelection [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:147]
     ↳ Resolves names and tags to project names, kept separate from directories because widening happens in names.
    └─> ProjectsService.readProjects(graph: ProjectGraph): NxProject[] [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:73]
       ↳ Lists every project the graph knows, sorted by name, keeping the root project, which resolves to `.`.
      └─> ProjectsService.toSorted(…)(…): number [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:80]
```

**8. `ProjectsService.resolveProjectNames`** — depth 3 · exported

```text
🚀 ProjectsService.resolveProjectNames(…): ResolvedProjectSelection [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:147]
   ↳ Resolves names and tags to project names, kept separate from directories because widening happens in names.
  └─> ProjectsService.readProjects(graph: ProjectGraph): NxProject[] [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:73]
     ↳ Lists every project the graph knows, sorted by name, keeping the root project, which resolves to `.`.
    └─> ProjectsService.toSorted(…)(…): number [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:80]
```

**9. `ProjectsService.toDirectories`** — depth 3 · exported

```text
🚀 ProjectsService.toDirectories(args: { graph: ProjectGraph; projectNames: readonly string[]; }): string[] [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:185]
   ↳ Maps project names to their workspace-relative roots, sorted and deduplicated.
  └─> ProjectsService.readProjects(graph: ProjectGraph): NxProject[] [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:73]
     ↳ Lists every project the graph knows, sorted by name, keeping the root project, which resolves to `.`.
    └─> ProjectsService.toSorted(…)(…): number [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:80]
```

**10. `ProjectsService.readProjects`** — depth 2 · exported

```text
🚀 ProjectsService.readProjects(graph: ProjectGraph): NxProject[] [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:73]
   ↳ Lists every project the graph knows, sorted by name, keeping the root project, which resolves to `.`.
  └─> ProjectsService.toSorted(…)(…): number [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:80]
```

**11. `ProjectsService.resolveDependencyClosure`** — depth 2 · exported

```text
🚀 ProjectsService.resolveDependencyClosure(args: { graph: ProjectGraph; projectNames: readonly string[]; }): string[] [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:87]
   ↳ Widens project names to their dependencies, not dependents, since stacks run downward.
  └─> ProjectsService.filter(…)(name: string): boolean [projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:93]
```

**12. `resolveProjectsService`** — depth 2 · exported

```text
🚀 resolveProjectsService(): Promise<ProjectsService> [projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:51]
   ↳ Resolves the service that reads the workspace's Nx project graph.
  └─> resolvePluginContext(): Promise<INestApplicationContext> [projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:63]
     ↳ Builds or returns this process's NestJS context, caching the pending promise on `globalThis` so concurrent callers…
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `InferredProjectsService.read` | 7 | `InferredProjectsService.buildExclusionFilter`, `WorkspaceProjectService.findProjects`, `WorkspaceProjectService.find`, `InferredProjectsService.map(…)`, `InferredProjectsService.some(…)`, `InferredProjectsService.map(…)`, `InferredProjectsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/inferred-projects/inferred-projects.service.ts:136` |
| `AffectedProjectsService.list` | 7 | `FileChangesService.list`, `NxService.listAffected`, `ConfigurationService.loadConfigurationFile`, `ConfigurationService.requireProjectTsconfigPath`, `AffectedProjectsService.map(…)`, `AffectedProjectsService.findProjects`, `AffectedProjectsService.comparesRoot` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/compare-task/modules/affected-projects/affected-projects.service.ts:126` |
| `OptionsService.resolvePluginOptions` | 6 | `OptionsService.refuseRenamedOptions`, `ConfigurationService.requireConfigurationPath`, `OptionsService.readString`, `ConfigurationService.requireProjectConfigurationPath`, `ConfigurationService.requireProjectTsconfigPath`, `OptionsService.readInputs` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:146` |

<details>
<summary>75 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ProjectsService.resolveProjectNames` | 6 | `ProjectsService.readProjects`, `ProjectsService.map(…)`, `ProjectsService.resolveTaggedNames`, `ProjectsService.map(…)`, `ProjectsService.readTags`, `ProjectsService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:147` |
| `PublishService.publish` | 6 | `RunService.prepare`, `CallidescopeService.measure`, `RunService.render`, `RunService.sync`, `PublishService.narrow`, `PublishService.judgeProjects` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/publish/publish.service.ts:85` |
| `PluginService.inferTargets` | 6 | `OptionsService.resolvePluginOptions`, `PluginService.loadWorkspaceConfiguration`, `InferredProjectsService.read`, `ReportOutputsService.collectReports`, `PluginService.listConfigurationInputs`, `PluginService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:206` |
| `PluginService.runCheckBatch` | 6 | `RunService.plan`, `PluginService.some(…)`, `PluginService.flatMap(…)`, `PluginService.map(…)`, `PluginService.traceWorkspace`, `PluginService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:329` |
| `CompareTaskService.runExecutor` | 6 | `ComparisonDeliveryService.readDestination`, `CompareTaskService.compareSelection`, `CompareTaskService.selectComparison`, `ComparisonDeliveryService.deliverNothing`, `ComparisonDeliveryService.deliver`, `ComparisonReportService.render` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/compare-task/compare-task.service.ts:106` |
| `PluginService.resolveTraceScope` | 5 | `ProjectsService.readProjectGraph`, `ProjectsService.resolveProjectNames`, `ProjectsService.resolveDependencyClosure`, `ProjectsService.toDirectories`, `PluginService.filter(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:263` |
| `AddressService.runExecutor` | 5 | `AddressService.filter(…)`, `ScopeService.resolveScope`, `OptionsService.readLookupOptions`, `AddressService.runDepth`, `AddressService.runBreadth` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:87` |
| `measureBatchExecutor` | 5 | `map(…)`, `checkTasks`, `filter(…)`, `writeTasks`, `filter(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/measure/batch-executor.ts:28` |
| `checkTasks` | 5 | `map(…)`, `resolvePluginService`, `PluginService.runCheckBatch`, `recordVerdicts`, `printNotices` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/measure/batch-executor.ts:49` |
| `OptionsService.readStringList` | 4 | `OptionsService.filter(…)`, `OptionsService.map(…)`, `OptionsService.flatMap(…)`, `OptionsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:128` |
| `PluginService.renderVerdict` | 4 | `VerdictService.judge`, `PluginService.some(…)`, `VerdictService.explain`, `MarkdownReportService.renderFindings` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:128` |
| `AffectedProjectsService.changesRoot` | 4 | `AffectedProjectsService.map(…)`, `AffectedProjectsService.some(…)`, `AffectedProjectsService.findPrograms`, `FileFilterService.buildFileFilter` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/compare-task/modules/affected-projects/affected-projects.service.ts:43` |
| `MeasureTaskService.publishReports` | 4 | `MeasureTaskService.namesNoProject`, `ScopeService.resolveScope`, `PublishService.publish`, `OptionsService.readConfiguration` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/measure-task/measure-task.service.ts:69` |
| `ProjectsService.toDirectories` | 3 | `ProjectsService.map(…)`, `ProjectsService.readProjects`, `ProjectsService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:185` |
| `InferredProjectsService.buildExclusionFilter` | 3 | `ProjectConfigurationPathMismatchError.constructor`, `ProjectTsconfigPathMismatchError.constructor`, `FileFilterService.buildFileFilter` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/inferred-projects/inferred-projects.service.ts:44` |
| `VerdictService.judge` | 3 | `ProjectReportsService.findOwnedFindings`, `ProjectReportsService.findUnreadProjects`, `VerdictService.some(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/verdict/verdict.service.ts:67` |
| `TargetsService.buildCallStackTargets` | 3 | `TargetsService.buildInputs`, `TargetsService.map(…)`, `TargetsService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/targets/targets.service.ts:50` |
| `PluginService.runCheck` | 3 | `RunService.plan`, `PluginService.traceWorkspace`, `PluginService.renderVerdict` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:306` |
| `ScopeService.resolveScope` | 3 | `OptionsService.readStringList`, `PluginService.resolveTraceScope`, `PluginService.describeRefusedScope` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/scope/scope.service.ts:34` |
| `AffectedProjectsService.findPrograms` | 3 | `AffectedProjectsService.filter(…)`, `AffectedProjectsService.map(…)`, `AffectedProjectsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/compare-task/modules/affected-projects/affected-projects.service.ts:92` |
| `AffectedProjectsService.findProjects` | 3 | `AffectedProjectsService.filter(…)`, `AffectedProjectsService.findPrograms`, `AffectedProjectsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/compare-task/modules/affected-projects/affected-projects.service.ts:110` |
| `MeasureTaskService.selectCheck` | 3 | `OptionsService.readConfiguration`, `MeasureTaskService.namesNoProject`, `ScopeService.resolveScope` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/measure-task/measure-task.service.ts:128` |
| `anonymous` | 3 | `resolvePluginService`, `PluginService.inferTargets`, `flatMap(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/index.ts:25` |
| `resolveTask` | 3 | `resolveMeasureTaskService`, `MeasureTaskService.selectCheck`, `readFailure` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/measure/batch-executor.ts:130` |
| `writeTasks` | 3 | `resolveMeasureTaskService`, `MeasureTaskService.publishReports`, `readFailure` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/measure/batch-executor.ts:160` |
| `OptionsService.readLookupOptions` | 2 | `OptionsService.readConfiguration`, `OptionsService.readFormat` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:111` |
| `ProjectsService.readTags` | 2 | `ProjectsService.toSorted(…)`, `ProjectsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:29` |
| `ProjectsService.resolveTaggedNames` | 2 | `ProjectsService.filter(…)`, `ProjectsService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:39` |
| `ProjectsService.readProjects` | 2 | `ProjectsService.toSorted(…)`, `ProjectsService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:73` |
| `ProjectsService.resolveDependencyClosure` | 2 | `ProjectsService.filter(…)`, `ProjectsService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:87` |
| `ProjectsService.resolveDirectories` | 2 | `ProjectsService.resolveProjectNames`, `ProjectsService.toDirectories` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:127` |
| `InferredProjectsService.coversProject` | 2 | `TracedProjectsService.tracesRoot`, `TracedProjectsService.searchesFolder` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/inferred-projects/inferred-projects.service.ts:93` |
| `InferredProjectsService.map(…)` | 2 | `InferredProjectsService.holdsProgram`, `InferredProjectsService.coversProject` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/inferred-projects/inferred-projects.service.ts:148` |
| `PublishService.judgeProjects` | 2 | `VerdictService.judge`, `VerdictService.explain` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/publish/publish.service.ts:36` |
| `ReportOutputsService.collectReports` | 2 | `ReportOutputsService.filter(…)`, `ReportOutputsService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/report-outputs/report-outputs.service.ts:27` |
| `ReportOutputsService.readProjectReports` | 2 | `ConfigurationService.loadConfigurationFile`, `ReportOutputsService.listReports` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/report-outputs/report-outputs.service.ts:71` |
| `PluginService.listConfigurationInputs` | 2 | `ConfigurationInputsService.list`, `PluginService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:76` |
| `PluginService.map(…)` | 2 | `TargetsService.buildLookupTargets`, `TargetsService.buildCallStackTargets` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:237` |
| `AffectedProjectsService.comparesRoot` | 2 | `TracedProjectsService.tracesRoot`, `AffectedProjectsService.changesRoot` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/compare-task/modules/affected-projects/affected-projects.service.ts:70` |
| `CompareTaskService.selectComparison` | 2 | `OptionsService.readConfiguration`, `AffectedProjectsService.list` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/compare-task/compare-task.service.ts:70` |
| `MeasureTaskService.checkProject` | 2 | `MeasureTaskService.selectCheck`, `PluginService.runCheck` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/measure-task/measure-task.service.ts:38` |
| `MeasureTaskService.runExecutor` | 2 | `MeasureTaskService.publishReports`, `MeasureTaskService.checkProject` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/measure-task/measure-task.service.ts:110` |
| `breadthExecutor` | 2 | `resolveAddressService`, `AddressService.runExecutor` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/breadth/executor.ts:11` |
| `compareExecutor` | 2 | `resolveCompareTaskService`, `CompareTaskService.runExecutor` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/compare/executor.ts:11` |
| `depthExecutor` | 2 | `resolveAddressService`, `AddressService.runExecutor` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/depth/executor.ts:11` |
| `measureExecutor` | 2 | `resolveMeasureTaskService`, `MeasureTaskService.runExecutor` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/measure/executor.ts:11` |
| `OptionsService.readInputs` | 1 | `OptionsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:53` |
| `OptionsService.flatMap(…)` | 1 | `OptionsService.isInputObject` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:56` |
| `OptionsService.refuseRenamedOptions` | 1 | `OptionRenamedError.constructor` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:76` |
| `OptionsService.readConfiguration` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:90` |
| `OptionsService.readFormat` | 1 | `OptionsService.find(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:101` |
| `VerdictService.reportUnreadProjects` | 1 | `VerdictService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/verdict/verdict.service.ts:28` |
| `VerdictService.explain` | 1 | `VerdictService.reportUnreadProjects` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/verdict/verdict.service.ts:55` |
| `PublishService.narrow` | 1 | `PublishService.filter(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/publish/publish.service.ts:56` |
| `ReportOutputsService.map(…)` | 1 | `ReportOutputsService.readProjectReports` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/report-outputs/report-outputs.service.ts:39` |
| `ReportOutputsService.listReports` | 1 | `ReportOutputsService.toPath` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/report-outputs/report-outputs.service.ts:54` |
| `TargetsService.buildLookupTargets` | 1 | `TargetsService.lookup` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/targets/targets.service.ts:112` |
| `TargetsService.lookup` | 1 | `TargetsService.buildInputs` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/targets/targets.service.ts:116` |
| `PluginService.map(…)` | 1 | `PluginService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:86` |
| `PluginService.loadWorkspaceConfiguration` | 1 | `ConfigurationService.loadConfigurationFile` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:109` |
| `PluginService.traceWorkspace` | 1 | `CallidescopeService.measure` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:162` |
| `PluginService.describeRefusedScope` | 1 | `PluginService.filter(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:189` |
| `PluginService.map(…)` | 1 | `PluginService.renderVerdict` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:357` |
| `AddressService.lookup` | 1 | `AddressLookupService.locate` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:43` |
| `AddressService.runBreadth` | 1 | `AddressService.lookup` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:75` |
| `AddressService.runDepth` | 1 | `AddressService.lookup` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:80` |
| `AffectedProjectsService.filter(…)` | 1 | `TracedProjectsService.searchesFolder` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/compare-task/modules/affected-projects/affected-projects.service.ts:101` |
| `CompareTaskService.compareSelection` | 1 | `BranchComparisonService.compareReferences` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/compare-task/compare-task.service.ts:44` |
| `MeasureTaskService.namesNoProject` | 1 | `OptionsService.readStringList` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/measure-task/measure-task.service.ts:57` |
| `resolveAddressService` | 1 | `resolvePluginContext` | `projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:23` |
| `resolveCompareTaskService` | 1 | `resolvePluginContext` | `projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:30` |
| `resolveMeasureTaskService` | 1 | `resolvePluginContext` | `projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:37` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:44` |
| `resolveProjectsService` | 1 | `resolvePluginContext` | `projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:51` |
| `map(…)` | 1 | `resolveTask` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/measure/batch-executor.ts:54` |

</details>
<!-- callidescope:end -->
