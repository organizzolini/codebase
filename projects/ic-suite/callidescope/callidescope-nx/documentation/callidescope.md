<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 89 |
| Files | 35 |
| Calls traced | 128 |
| Call stacks | 7 |
| Deepest stack | 17 |
| Stacks through recursion | 0 |
| Unfollowable calls | 4 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `breadthExecutor`** — depth ≥ 17 · orphan-root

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

**2. `depthExecutor`** — depth ≥ 17 · orphan-root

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

**3. `gateBatchExecutor`** — depth ≥ 16 · orphan-root

```text
🚀 gateBatchExecutor(…): Promise<Record<string, GateBatchTaskResult>> [projects/ic-suite/callidescope/callidescope-nx/src/executors/gate/batch-executor.ts:30]
   ↳ Gates every task Nx batched from one shared trace, judging each task by its own project's findings.
  └─> PluginService.runGateBatch(args: RunGateBatchArguments): Promise<Record<string, RunTraceResult>> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:418]
     ↳ Gates every task of a batch from one trace of their combined scope, judging each task by the projects it owns.
    └─> PluginService.traceWorkspace(args: TraceArguments): Promise<TraceOutcome> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:268]
       ↳ Traces a workspace, writing the same two log lines `callidescope` does, so a gate and a command line read alike.
      └─> CallidescopeService.trace(args: TraceArguments): Promise<TraceOutcome> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:428]
         ↳ Traces a workspace and returns everything the run found.
        └─> CallidescopeService.analyze(…): AnalyzeOutcome [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:328]
           ↳ Derives every finding from the collected callables.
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
<summary>4 more call stacks</summary>

**4. `gateExecutor`** — depth ≥ 16 · orphan-root

```text
🚀 gateExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/callidescope/callidescope-nx/src/executors/gate/executor.ts:16]
   ↳ Fails one project's task when its call stacks break their limits. Prints only the deciding stacks.
  └─> PluginService.runGate(args: RunGateArguments): Promise<RunTraceResult> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:395]
     ↳ Traces the resolved directories and judges the findings against each in-scope project's declared limits.
    └─> PluginService.traceWorkspace(args: TraceArguments): Promise<TraceOutcome> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:268]
       ↳ Traces a workspace, writing the same two log lines `callidescope` does, so a gate and a command line read alike.
      └─> CallidescopeService.trace(args: TraceArguments): Promise<TraceOutcome> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:428]
         ↳ Traces a workspace and returns everything the run found.
        └─> CallidescopeService.analyze(…): AnalyzeOutcome [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:328]
           ↳ Derives every finding from the collected callables.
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

**5. `traceExecutor`** — depth ≥ 16 · orphan-root

```text
🚀 traceExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/callidescope/callidescope-nx/src/executors/trace/executor.ts:15]
   ↳ Traces one selection of Nx projects, defaulting to the target's own project when none are named.
  └─> PluginService.runTrace(args: RunTraceArguments): Promise<RunTraceResult> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:457]
     ↳ Traces the resolved directories and renders the report, judged by the gate's predicate.
    └─> PluginService.traceWorkspace(args: TraceArguments): Promise<TraceOutcome> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:268]
       ↳ Traces a workspace, writing the same two log lines `callidescope` does, so a gate and a command line read alike.
      └─> CallidescopeService.trace(args: TraceArguments): Promise<TraceOutcome> [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:428]
         ↳ Traces a workspace and returns everything the run found.
        └─> CallidescopeService.analyze(…): AnalyzeOutcome [projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:328]
           ↳ Derives every finding from the collected callables.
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

**6. `anonymous`** — depth ≥ 8 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/callidescope/callidescope-nx/src/index.ts:53]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:310]
     ↳ Infers this plugin's targets onto every project holding a tsconfig at `projectTsconfigPath`, skipping the workspace…
    └─> PluginService.buildExclusionFilter(…): Promise<FileFilter> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:85]
       ↳ Builds the predicate for projects the workspace configuration excludes from every trace.
      └─> PluginService.loadWorkspaceConfiguration(…): Promise<ResolvedCallidescopeConfiguration | undefined> [projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:217]
         ↳ Loads the workspace configuration, or `undefined` when it cannot be read.
        └─> ConfigurationService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:63]
           ↳ Loads a configuration, and says what the file itself declared and which file answered.
          └─> ConfigurationFileService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:210]
             ↳ Loads a configuration, returning the authored object and the file it came from.
            └─> ConfigurationFileService.resolveConfigurationPath(configurationPath: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:99]
               ↳ Resolves a configuration path against the working directory, and nothing else.
              └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:77]
```

**7. `resolveProjectsService`** — depth 2 · orphan-root

```text
🚀 resolveProjectsService(): Promise<ProjectsService> [projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:42]
   ↳ Resolves the service that reads the workspace's Nx project graph.
  └─> resolvePluginContext(): Promise<INestApplicationContext> [projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:61]
     ↳ Builds or returns this process's NestJS context, caching the pending promise on `globalThis` so concurrent callers…
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `traceExecutor` | 7 | `resolveScopeService`, `ScopeService.resolveScope`, `resolveOptionsService`, `resolvePluginService`, `PluginService.runTrace`, `OptionsService.readConfiguration`, `OptionsService.readFormat` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/trace/executor.ts:15` |
| `ProjectsService.resolveProjectNames` | 6 | `ProjectsService.readProjects`, `ProjectsService.map(…)`, `ProjectsService.resolveTaggedNames`, `ProjectsService.map(…)`, `ProjectsService.readTags`, `ProjectsService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:147` |
| `gateExecutor` | 6 | `resolveScopeService`, `ScopeService.resolveScope`, `resolveOptionsService`, `resolvePluginService`, `PluginService.runGate`, `OptionsService.readConfiguration` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/gate/executor.ts:16` |

<details>
<summary>41 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `OptionsService.readStringList` | 5 | `OptionsService.isUnknownArray`, `OptionsService.filter(…)`, `OptionsService.map(…)`, `OptionsService.flatMap(…)`, `OptionsService.filter(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:96` |
| `PluginService.inferTargets` | 5 | `OptionsService.resolvePluginOptions`, `PluginService.buildExclusionFilter`, `PluginService.holdsProgram`, `PluginService.buildInferredTargets`, `PluginService.isExcludedProject` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:310` |
| `PluginService.runGateBatch` | 5 | `RunService.plan`, `PluginService.flatMap(…)`, `PluginService.map(…)`, `PluginService.traceWorkspace`, `PluginService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:418` |
| `PluginService.runTrace` | 5 | `RunService.plan`, `PluginService.traceWorkspace`, `VerdictService.judge`, `RunService.renderMarkdown`, `VerdictService.explain` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:457` |
| `AddressService.runExecutor` | 5 | `AddressService.filter(…)`, `ScopeService.resolveScope`, `OptionsService.readLookupOptions`, `AddressService.runDepth`, `AddressService.runBreadth` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:87` |
| `gateBatchExecutor` | 5 | `map(…)`, `resolvePluginService`, `PluginService.runGateBatch`, `recordVerdicts`, `printFailures` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/gate/batch-executor.ts:30` |
| `OptionsService.resolvePluginOptions` | 4 | `ConfigurationService.requireConfigurationPath`, `OptionsService.readString`, `ConfigurationService.requireProjectConfigurationPath`, `ConfigurationService.requireProjectTsconfigPath` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:112` |
| `PluginService.buildExclusionFilter` | 4 | `PluginService.loadWorkspaceConfiguration`, `ProjectConfigurationPathMismatchError.constructor`, `ProjectTsconfigPathMismatchError.constructor`, `FileFilterService.buildFileFilter` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:85` |
| `PluginService.renderGateVerdict` | 4 | `VerdictService.judge`, `PluginService.some(…)`, `VerdictService.explain`, `MarkdownReportService.renderFindings` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:236` |
| `PluginService.resolveTraceScope` | 4 | `ProjectsService.readProjectGraph`, `ProjectsService.resolveProjectNames`, `ProjectsService.resolveDependencyClosure`, `ProjectsService.resolveDirectories` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:358` |
| `anonymous` | 4 | `resolvePluginService`, `PluginService.inferTargets`, `filter(…)`, `map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/index.ts:53` |
| `resolveTask` | 4 | `resolveOptionsService`, `resolveScopeService`, `ScopeService.resolveScope`, `OptionsService.readConfiguration` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/gate/batch-executor.ts:107` |
| `ProjectsService.toDirectories` | 3 | `ProjectsService.map(…)`, `ProjectsService.readProjects`, `ProjectsService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:185` |
| `VerdictService.judge` | 3 | `ProjectReportsService.findOwnedFindings`, `ProjectReportsService.findUnreadProjects`, `VerdictService.some(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/verdict/verdict.service.ts:67` |
| `PluginService.runGate` | 3 | `RunService.plan`, `PluginService.traceWorkspace`, `PluginService.renderGateVerdict` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:395` |
| `ScopeService.resolveScope` | 3 | `OptionsService.readStringList`, `PluginService.resolveTraceScope`, `PluginService.describeRefusedScope` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/scope/scope.service.ts:34` |
| `OptionsService.readLookupOptions` | 2 | `OptionsService.readConfiguration`, `OptionsService.readFormat` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:79` |
| `ProjectsService.readTags` | 2 | `ProjectsService.toSorted(…)`, `ProjectsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:29` |
| `ProjectsService.resolveTaggedNames` | 2 | `ProjectsService.filter(…)`, `ProjectsService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:39` |
| `ProjectsService.readProjects` | 2 | `ProjectsService.toSorted(…)`, `ProjectsService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:73` |
| `ProjectsService.resolveDependencyClosure` | 2 | `ProjectsService.filter(…)`, `ProjectsService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:87` |
| `ProjectsService.resolveDirectories` | 2 | `ProjectsService.resolveProjectNames`, `ProjectsService.toDirectories` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/projects/projects.service.ts:127` |
| `breadthExecutor` | 2 | `resolveAddressService`, `AddressService.runExecutor` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/breadth/executor.ts:11` |
| `depthExecutor` | 2 | `resolveAddressService`, `AddressService.runExecutor` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/depth/executor.ts:11` |
| `OptionsService.readConfiguration` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:58` |
| `OptionsService.readFormat` | 1 | `OptionsService.find(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/options/options.service.ts:69` |
| `VerdictService.reportUnreadProjects` | 1 | `VerdictService.map(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/verdict/verdict.service.ts:28` |
| `VerdictService.explain` | 1 | `VerdictService.reportUnreadProjects` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/modules/verdict/verdict.service.ts:55` |
| `PluginService.loadWorkspaceConfiguration` | 1 | `ConfigurationService.loadConfigurationFile` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:217` |
| `PluginService.traceWorkspace` | 1 | `CallidescopeService.trace` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:268` |
| `PluginService.describeRefusedScope` | 1 | `PluginService.filter(…)` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:293` |
| `PluginService.map(…)` | 1 | `PluginService.renderGateVerdict` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/plugin/plugin.service.ts:443` |
| `AddressService.lookup` | 1 | `AddressLookupService.locate` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:43` |
| `AddressService.runBreadth` | 1 | `AddressService.lookup` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:75` |
| `AddressService.runDepth` | 1 | `AddressService.lookup` | `projects/ic-suite/callidescope/callidescope-nx/src/modules/address/address.service.ts:80` |
| `resolveAddressService` | 1 | `resolvePluginContext` | `projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:21` |
| `resolveOptionsService` | 1 | `resolvePluginContext` | `projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:28` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:35` |
| `resolveProjectsService` | 1 | `resolvePluginContext` | `projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:42` |
| `resolveScopeService` | 1 | `resolvePluginContext` | `projects/ic-suite/callidescope/callidescope-nx/src/plugin-context.utilities.ts:49` |
| `map(…)` | 1 | `resolveTask` | `projects/ic-suite/callidescope/callidescope-nx/src/executors/gate/batch-executor.ts:34` |

</details>
<!-- callidescope:end -->
