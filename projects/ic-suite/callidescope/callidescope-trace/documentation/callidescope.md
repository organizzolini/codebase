<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-trace`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 277 |
| Files | 85 |
| Calls traced | 306 |
| Call stacks | 5 |
| Deepest stack | 10 |
| Stacks through recursion | 1 |
| Unfollowable calls | 6 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 11 |
| `maximumCallableBreadth` | 9 |

### Call stacks (depth)

**1. `RenderMeasurementService.measureRender`** — depth 10 · orphan-root

```text
🚀 RenderMeasurementService.measureRender(args: MeasureRenderArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/render-measurement.service.ts:134]
   ↳ Measures configured React metrics below the supplied entry-point roots.
  └─> RenderMeasurementTreeService.measureComponent(…): ReactNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:434]
     ↳ Expands a component template and memoizes by children and visited set.
    └─> RenderMeasurementTreeService.measureComponentSummary(…): ReactNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:301]
       ↳ Measures a component after recording its member in the active SCC path.
      └─> RenderMeasurementTreeService.measureComponentOutput(…): ReactNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:255]
         ↳ Measures template output and routes passed children through its slot.
        └─> RenderMeasurementTreeService.combineNodes(…): ReactNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:60]
           ↳ Measures sibling nodes and accumulates their transparent-root counts.
          └─> RenderMeasurementTreeService.measureNode(…): ReactNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:356]
             ↳ Measures one node, expanding traced components into their templates.
            └─> RenderMeasurementTreeService.measureComponentNode(…): ReactNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:201]
               ↳ Measures traced, vendored, and recursive component nodes.
              └─> RenderMeasurementTreeService.combineFallbackChildren(…): ReactNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:37]
                 ↳ Preserves template roots and marks fallback children as lower-bound paths.
                └─> TreeAttachmentService.attachChildren(…): { found: boolean; roots: readonly ReactNode[]; } [projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/modules/tree-attachment/tree-attachment.service.ts:68]
                   ↳ Attaches children at the selected slot, preserving other node identities.
                  └─> TreeAttachmentService.findSlotPath(…): readonly RenderTreePathSegment[] | undefined [projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/modules/tree-attachment/tree-attachment.service.ts:23]
                     ↳ Finds the slot by identity without recursing through the template tree.
```

**2. `ProgramService.resolveProjectFiles`** — depth ≥ 5 · orphan-root

```text
🚀 ProgramService.resolveProjectFiles(project: WorkspaceProject): readonly string[] [projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:202]
  └─> ProgramService.buildProgram(args: { project: WorkspaceProject; workspaceRoot: string; }): ProjectProgram [projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:102]
     ↳ Builds one project's program, checker, and owned-file set.
    └─> CompilerHostService.createHost(args: { options: ts.CompilerOptions; workspaceRoot: string; }): ts.CompilerHost [projects/ic-suite/callidescope/callidescope-trace/src/modules/program/compiler-host.service.ts:99]
       ↳ Creates a compiler host that reuses parsed source files. `setParentNodes` is on because the package reads…
      └─> CompilerHostService.resolveModuleCache(options: ts.CompilerOptions, workspaceRoot: string): ts.ModuleResolutionCache [projects/ic-suite/callidescope/callidescope-trace/src/modules/program/compiler-host.service.ts:63]
         ↳ Returns the module resolution cache for one working directory.
        └─> CompilerHostService.createModuleResolutionCache(…)(fileName: string): string [projects/ic-suite/callidescope/callidescope-trace/src/modules/program/compiler-host.service.ts:75]
```

**3. `CallablesService.visit`** — depth 5 · orphan-root

```text
🚀 CallablesService.visit(node: ts.Node): void [projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callables.service.ts:49]
  └─> CallablesService.describe(args: DescribeCallableArguments): DiscoveredCallable [projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callables.service.ts:117]
     ↳ Turns one declaration into a fully described node.
    └─> CallableIdentityService.readDisplayName(declaration: CallableDeclaration): string [projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callable-identity.service.ts:119]
       ↳ Builds the qualified name a report prints for a callable.
      └─> CallableIdentityService.readMemberName(declaration: CallableDeclaration): string [projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callable-identity.service.ts:181]
         ↳ Reads the member name, falling back to the shape it was written in.
        └─> CallableIdentityService.readBindingName(node: ts.Node): string | undefined [projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callable-identity.service.ts:47]
           ↳ Reads the name a property, variable, or parameter declaration binds.
```

<details>
<summary>2 more call stacks</summary>

**4. `FileFilterService.isExcluded`** — depth ≥ 4 · orphan-root

```text
🚀 FileFilterService.isExcluded(workspaceRelativePath: string): boolean [projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/file-filter.service.ts:152]
  └─> FileFilterService.isExcludedByOwningProject(…): boolean [projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/file-filter.service.ts:46]
     ↳ True when the project owning a file excludes it with its own glob, matched relative to that project's root.
    └─> WorkspaceService.resolveOwningProject(…): WorkspaceProject | undefined [projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:225]
       ↳ Names the traced project whose root most narrowly contains a file, or `undefined` when none does.
      └─> WorkspaceService.isContainedByRoot(args: { root: string; workspaceRelativePath: string; }): boolean [projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:105]
         ↳ True when a project's root is a path-segment prefix of a file's path; the empty root contains every file.
```

**5. `FileFilterService.isExcluded`** — depth 2 · orphan-root

```text
🚀 FileFilterService.isExcluded(workspaceRelativePath: string): boolean [projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/file-filter.service.ts:134]
  └─> FileFilterService.some(…)(glob: string): boolean [projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/file-filter.service.ts:136]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CallablesService.describe` | 8 | `CallableIdentityService.readDisplayName`, `CallableIdentityService.readEnclosingTypeName`, `CallableIdentityService.buildId`, `CallableIdentityService.isExported`, `CallableIdentityService.readKind`, `CallableIdentityService.readLocation`, `CallableIdentityService.readMemberName`, `CallableIdentityService.countStatements` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callables.service.ts:117` |
| `EdgesService.buildSiteEdges` | 7 | `EdgesService.collectCallbackEdges`, `EdgesService.resolveSite`, `EdgesService.filter(…)`, `EdgesService.filter(…)`, `EdgesService.map(…)`, `EdgesService.filter(…)`, `EdgesService.readLocation` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:58` |
| `SymbolResolutionService.resolveSymbol` | 6 | `SymbolResolutionService.unwrapAlias`, `SymbolResolutionService.every(…)`, `SymbolResolutionService.readBodied`, `SymbolResolutionService.readResolution`, `SymbolResolutionService.find(…)`, `SymbolResolutionService.resolveThroughHierarchy` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/symbol-resolution.service.ts:154` |

<details>
<summary>138 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `WorkspaceService.discoverProjects` | 5 | `WorkspaceService.map(…)`, `WorkspaceService.findAllProjectDirectories`, `WorkspaceService.isExcludedProject`, `ProgramConfigurationError.constructor`, `WorkspaceService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:152` |
| `ProgramService.assignOwnership` | 5 | `ProgramService.toRealPath`, `ProgramService.map(…)`, `WorkspaceService.toWorkspaceRelative`, `WorkspaceService.resolveOwningProject`, `ProgramService.find(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:51` |
| `EntriesService.resolve` | 5 | `EntriesService.toRules`, `EntriesService.map(…)`, `EntriesService.classifyEveryCallable`, `EntriesService.rootDeclaredAddresses`, `EntriesService.promoteOrphans` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:282` |
| `GraphAssemblyService.assemble` | 5 | `GraphService.assemble`, `EdgesService.build`, `ComponentsService.condense`, `BreadthService.measure`, `GraphDepthService.measure` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/graph-assembly.service.ts:43` |
| `AddressService.resolve` | 4 | `AddressService.parseAddress`, `AddressService.describeInvalidAddress`, `AddressService.findMatches`, `AddressService.toCandidates` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/address.service.ts:208` |
| `ClassesService.resolveImplementations` | 4 | `ClassesService.collectDerived`, `ClassesService.filter(…)`, `ClassesService.filterAssignable`, `ClassesService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/classes/classes.service.ts:190` |
| `DocumentationService.read` | 4 | `DocumentationService.readSymbol`, `DocumentationService.readSummary`, `DocumentationService.filter(…)`, `DocumentationService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/documentation/documentation.service.ts:65` |
| `TagsService.isIntrinsicElement` | 4 | `TagsService.getTagSymbol`, `TagsService.resolveSymbol`, `TagsService.some(…)`, `TagsService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:44` |
| `TagsService.classifyTag` | 4 | `TagsService.isReactFragment`, `TagsService.isIntrinsicElement`, `TagsService.resolveComponentSymbol`, `TagsService.getTagSymbol` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:305` |
| `RenderMeasurementTreeService.measureComponentOutput` | 4 | `RenderMeasurementTreeService.markLowerBound`, `RenderMeasurementTreeService.combineNodes`, `RenderMeasurementTreeService.combineFallbackChildren`, `TreeAttachmentService.attachChildren` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:255` |
| `RenderMeasurementTreeService.measureNode` | 4 | `RenderMeasurementTreeService.combineNodes`, `RenderMeasurementTreeService.prependFrame`, `RenderMeasurementTreeService.maximumMetric`, `RenderMeasurementTreeService.measureComponentNode` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:356` |
| `RenderMeasurementContextService.buildContext` | 4 | `RenderMeasurementContextService.buildGraph`, `ComponentsService.condense`, `GraphDepthService.measure`, `RenderMeasurementContextService.findCyclicCallables` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/render-measurement-context.service.ts:151` |
| `RenderMeasurementService.measureCollection` | 4 | `RenderSitesService.collectTemplate`, `RenderMeasurementContextService.buildContext`, `RenderMeasurementTreeService.measureComponent`, `RenderMeasurementService.toFindings` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/render-measurement.service.ts:85` |
| `AddressService.describeCandidates` | 3 | `AddressService.countCandidatesByLine`, `AddressService.some(…)`, `AddressService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/address.service.ts:159` |
| `AddressService.listAddresses` | 3 | `AddressService.toAddress`, `AddressService.map(…)`, `AddressService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/address.service.ts:185` |
| `ProgramService.buildProgram` | 3 | `ProgramService.parseConfiguration`, `CompilerHostService.createHost`, `ProgramService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:102` |
| `ProgramService.parseConfiguration` | 3 | `ProgramService.readJsonConfigFile(…)`, `ProgramConfigurationError.constructor`, `ProgramService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:131` |
| `ProgramService.buildPrograms` | 3 | `WorkspaceService.walkImportedProjectClosure`, `ProgramService.toSorted(…)`, `ProgramService.assignOwnership` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:194` |
| `CallablesService.collectFromProgram` | 3 | `CallablesService.readOwnedPath`, `WorkspaceService.isTestFile`, `CallablesService.collectFromFile` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callables.service.ts:72` |
| `ClassesService.indexProgram` | 3 | `ExternalService.isExternal`, `ClassesService.indexMembers`, `ClassesService.indexHeritage` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/classes/classes.service.ts:168` |
| `EdgesService.collectCallbackEdges` | 3 | `EdgesService.map(…)`, `EdgesService.filter(…)`, `EdgesService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:126` |
| `EntriesService.classify` | 3 | `EntriesService.hasConfiguredDecorator`, `EntriesService.isCommandRunnerMethod`, `EntriesService.isBootstrapFunction` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:58` |
| `ComponentsService.condense` | 3 | `ComponentsService.openNode`, `ComponentsService.step`, `ComponentsService.buildSuccessors` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/traversal/components.service.ts:169` |
| `TagsService.isReactFragment` | 3 | `TagsService.resolveSymbol`, `TagsService.getTagSymbol`, `TagsService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:88` |
| `TagsService.resolveComponentExpression` | 3 | `TagsService.readReactWrapper`, `TagsService.resolveLazyComponent`, `TagsService.resolveComponentSymbol` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:126` |
| `TagsService.resolveComponentSymbol` | 3 | `TagsService.resolveSymbol`, `TagsService.isNodeModuleDeclaration`, `TagsService.unwrapComponent` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:173` |
| `TagsService.unwrapComponent` | 3 | `TagsService.readReactWrapper`, `TagsService.resolveLazyComponent`, `TagsService.resolveComponentExpression` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:259` |
| `RenderSitesService.isChildrenExpression` | 3 | `RenderSitesService.isChildrenPropertyAccess`, `RenderSitesService.isChildrenIdentifier`, `RenderSitesService.isRenderedChildrenExpression` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:108` |
| `RenderSitesService.readRenderFrame` | 3 | `RenderSitesService.isJsxNode`, `RenderSitesService.readRenderNode`, `RenderSitesService.isChildrenExpression` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:265` |
| `RenderMeasurementTreeService.combineFallbackChildren` | 3 | `RenderMeasurementTreeService.combineNodes`, `RenderMeasurementTreeService.markLowerBound`, `RenderMeasurementTreeService.combineSummaries` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:37` |
| `RenderMeasurementTreeService.combineNodes` | 3 | `RenderMeasurementTreeService.emptySummary`, `RenderMeasurementTreeService.measureNode`, `RenderMeasurementTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:60` |
| `RenderMeasurementTreeService.measureComponentNode` | 3 | `RenderMeasurementTreeService.componentLeaf`, `RenderMeasurementTreeService.measureComponent`, `RenderMeasurementTreeService.prependFrame` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:201` |
| `RenderMeasurementService.measureRender` | 3 | `RenderMeasurementContextService.buildContext`, `RenderMeasurementTreeService.measureComponent`, `RenderMeasurementService.toFindings` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/render-measurement.service.ts:134` |
| `AddressService.parseAddress` | 2 | `AddressService.parseSymbolPath`, `AddressService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/address.service.ts:83` |
| `CallableIdentityService.readDisplayName` | 2 | `CallableIdentityService.readMemberName`, `CallableIdentityService.readEnclosingTypeName` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callable-identity.service.ts:119` |
| `CallableIdentityService.readMemberName` | 2 | `CallableIdentityService.readBindingName`, `CallableIdentityService.describeCallbackArgument` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callable-identity.service.ts:181` |
| `WorkspaceService.findProjectDirectories` | 2 | `WorkspaceService.toWorkspaceRelative`, `WorkspaceService.isExcludedFromScan` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:64` |
| `WorkspaceService.walkImportedProjectClosure` | 2 | `WorkspaceService.resolveOwningProject`, `WorkspaceService.isClosureDestination` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:264` |
| `FileFilterService.isExcludedByOwningProject` | 2 | `WorkspaceService.resolveOwningProject`, `FileFilterService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/file-filter.service.ts:46` |
| `CompilerHostService.createHost` | 2 | `CompilerHostService.resolveModuleCache`, `CompilerHostService.memoize` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/compiler-host.service.ts:99` |
| `ProgramService.readPulledInPaths` | 2 | `ProgramService.toRealPath`, `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:163` |
| `ProgramService.resolveProjectFiles` | 2 | `ProgramService.buildProgram`, `ProgramService.readPulledInPaths` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:202` |
| `CallablesService.visit` | 2 | `CallablesService.isCallableDeclaration`, `CallablesService.describe` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callables.service.ts:49` |
| `CallablesService.readOwnedPath` | 2 | `ProgramService.toRealPath`, `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callables.service.ts:159` |
| `ClassesService.readMemberDeclarations` | 2 | `ClassesService.filter(…)`, `ClassesService.filter(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/classes/classes.service.ts:138` |
| `CallSitesService.visit` | 2 | `CallSitesService.isNestedBody`, `CallSitesService.readFunctionArguments` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/call-sites.service.ts:61` |
| `SymbolResolutionService.resolveThroughHierarchy` | 2 | `SymbolResolutionService.readOwner`, `ClassesService.resolveImplementations` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/symbol-resolution.service.ts:203` |
| `SymbolResolutionService.resolve` | 2 | `SymbolResolutionService.readCalleeName`, `SymbolResolutionService.resolveSymbol` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/symbol-resolution.service.ts:253` |
| `EdgesService.readLocation` | 2 | `WorkspaceService.toWorkspaceRelative`, `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:171` |
| `EdgesService.resolveCallableId` | 2 | `WorkspaceService.toWorkspaceRelative`, `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:194` |
| `EdgesService.resolveSite` | 2 | `SymbolResolutionService.resolveConstructor`, `SymbolResolutionService.resolve` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:218` |
| `EdgesService.build` | 2 | `CallSitesService.collect`, `EdgesService.buildSiteEdges` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:243` |
| `EntriesService.classifyEveryCallable` | 2 | `EntriesService.classify`, `EntriesService.readRules` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:93` |
| `EntriesService.hasConfiguredDecorator` | 2 | `EntriesService.some(…)`, `EntriesService.readDecoratorNames` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:108` |
| `EntriesService.rootDeclaredAddresses` | 2 | `EntriesService.listDeclaringConfigurations`, `EntriesService.rootDeclaredAddress` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:241` |
| `GraphService.assemble` | 2 | `GraphService.append`, `GraphService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/graph.service.ts:44` |
| `GraphDepthService.measure` | 2 | `GraphDepthService.combine`, `GraphDepthService.hasUnresolved` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/graph-depth.service.ts:95` |
| `ComponentsService.finishFrame` | 2 | `ComponentsService.closeNode`, `ComponentsService.liftLowLink` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/traversal/components.service.ts:58` |
| `ComponentsService.step` | 2 | `ComponentsService.finishFrame`, `ComponentsService.visitSuccessor` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/traversal/components.service.ts:102` |
| `ComponentsService.visitSuccessor` | 2 | `ComponentsService.openNode`, `ComponentsService.liftLowLink` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/traversal/components.service.ts:125` |
| `PathsService.buildDeepestPath` | 2 | `PathsService.orderMembers`, `PathsService.buildFrame` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/traversal/paths.service.ts:54` |
| `PathsService.buildFrame` | 2 | `DocumentationService.read`, `SignaturesService.read` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/traversal/paths.service.ts:95` |
| `AddressDepthService.toStack` | 2 | `PathsService.buildFrame`, `AddressDepthService.isLowerBound` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/address-depth.service.ts:100` |
| `AddressDepthService.buildDownwardStacks` | 2 | `AddressDepthService.traverse`, `AddressDepthService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/address-depth.service.ts:163` |
| `AddressDepthService.buildUpwardStacks` | 2 | `AddressDepthService.traverse`, `AddressDepthService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/address-depth.service.ts:186` |
| `TagsService.readReactWrapper` | 2 | `TagsService.resolveSymbol`, `TagsService.isReactDeclaration` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:106` |
| `RenderSitesService.appendChildren` | 2 | `RenderSitesService.isLogicalOperator`, `RenderSitesService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:37` |
| `RenderSitesService.hasJsx` | 2 | `RenderSitesService.isJsxNode`, `RenderSitesService.forEachChild(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:98` |
| `RenderSitesService.isRenderedBranchExpression` | 2 | `RenderSitesService.readRenderBranchExpression`, `RenderSitesService.isRenderedJsxExpression` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:176` |
| `RenderSitesService.isRenderedChildrenExpression` | 2 | `RenderSitesService.isRenderedJsxExpression`, `RenderSitesService.isRenderedBranchExpression` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:209` |
| `RenderSitesService.readRenderNode` | 2 | `TagsService.classifyTag`, `RenderSitesService.resolveTargetId` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:298` |
| `RenderSitesService.resolveCallableDeclaration` | 2 | `RenderSitesService.resolveClassRender`, `RenderSitesService.resolveVariableCallable` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:342` |
| `RenderSitesService.resolveTargetId` | 2 | `RenderSitesService.resolveCallableDeclaration`, `CallableIdentityService.buildId` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:383` |
| `RenderSitesService.collectTemplate` | 2 | `RenderSitesService.readRenderFrame`, `RenderSitesService.appendChildren` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:441` |
| `RenderMeasurementTreeService.combineSummaries` | 2 | `RenderMeasurementTreeService.emptySummary`, `RenderMeasurementTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:103` |
| `RenderMeasurementTreeService.measureComponentSummary` | 2 | `RenderMeasurementTreeService.measureComponentOutput`, `RenderMeasurementTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:301` |
| `AddressService.toCandidates` | 1 | `AddressService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/address.service.ts:131` |
| `AddressService.map(…)` | 1 | `AddressService.toAddress` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/address.service.ts:196` |
| `CallableIdentityService.isExported` | 1 | `CallableIdentityService.findAncestor(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callable-identity.service.ts:99` |
| `CallableIdentityService.readEnclosingTypeName` | 1 | `CallableIdentityService.findAncestor(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callable-identity.service.ts:127` |
| `CallableIdentityService.readKind` | 1 | `CallableIdentityService.readBoundKind` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callable-identity.service.ts:140` |
| `WorkspaceService.findAllProjectDirectories` | 1 | `WorkspaceService.findProjectDirectories` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:43` |
| `WorkspaceService.isExcludedProject` | 1 | `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:131` |
| `WorkspaceService.map(…)` | 1 | `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:155` |
| `WorkspaceService.resolveOwningProject` | 1 | `WorkspaceService.isContainedByRoot` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:225` |
| `FileFilterService.buildFileFilter` | 1 | `FileFilterService.listIgnoredFiles` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/file-filter.service.ts:110` |
| `FileFilterService.isExcluded` | 1 | `FileFilterService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/file-filter.service.ts:134` |
| `FileFilterService.isExcluded` | 1 | `FileFilterService.isExcludedByOwningProject` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/file-filter.service.ts:152` |
| `CompilerHostService.resolveModuleCache` | 1 | `CompilerHostService.createModuleResolutionCache(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/compiler-host.service.ts:63` |
| `ProgramService.map(…)` | 1 | `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:120` |
| `CallablesService.collect` | 1 | `CallablesService.collectFromProgram` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callables.service.ts:183` |
| `ExternalService.isExternal` | 1 | `ExternalService.computeVerdict` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/classes/external.service.ts:59` |
| `ClassesService.filterAssignable` | 1 | `ClassesService.filter(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/classes/classes.service.ts:76` |
| `ClassesService.build` | 1 | `ClassesService.indexProgram` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/classes/classes.service.ts:161` |
| `ClassesService.flatMap(…)` | 1 | `ClassesService.readMemberDeclarations` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/classes/classes.service.ts:218` |
| `CallSitesService.readFunctionArguments` | 1 | `CallSitesService.filter(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/call-sites.service.ts:41` |
| `CallSitesService.collect` | 1 | `CallSitesService.visit` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/call-sites.service.ts:53` |
| `SymbolResolutionService.readBodied` | 1 | `SymbolResolutionService.filter(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/symbol-resolution.service.ts:83` |
| `SymbolResolutionService.filter(…)` | 1 | `SymbolResolutionService.isBodyCarrying` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/symbol-resolution.service.ts:86` |
| `SymbolResolutionService.every(…)` | 1 | `ExternalService.isExternal` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/symbol-resolution.service.ts:169` |
| `SymbolResolutionService.find(…)` | 1 | `SymbolResolutionService.isAbstractMember` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/symbol-resolution.service.ts:189` |
| `EdgesService.filter(…)` | 1 | `ExternalService.isExternal` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:76` |
| `EdgesService.map(…)` | 1 | `EdgesService.resolveCallableId` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:79` |
| `EdgesService.filter(…)` | 1 | `EdgesService.isExcludedCallee` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:88` |
| `EdgesService.map(…)` | 1 | `EdgesService.resolveCallableId` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:133` |
| `EdgesService.map(…)` | 1 | `EdgesService.readLocation` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:141` |
| `EdgesService.isExcludedCallee` | 1 | `EdgesService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:157` |
| `EntriesService.isCommandRunnerMethod` | 1 | `EntriesService.hasConfiguredDecorator` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:126` |
| `EntriesService.promoteOrphans` | 1 | `EntriesService.readRules` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:157` |
| `EntriesService.readDecoratorNames` | 1 | `EntriesService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:178` |
| `EntriesService.rootDeclaredAddress` | 1 | `AddressService.resolve` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:210` |
| `EntriesService.map(…)` | 1 | `EntriesService.toRules` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:296` |
| `BreadthService.describeDirectCalls` | 1 | `BreadthService.toReferences` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/breadth.service.ts:57` |
| `GraphDepthService.combine` | 1 | `GraphDepthService.foldSuccessors` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/graph-depth.service.ts:30` |
| `GraphDepthService.hasUnresolved` | 1 | `GraphDepthService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/graph-depth.service.ts:83` |
| `ComponentsService.buildSuccessors` | 1 | `ComponentsService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/traversal/components.service.ts:146` |
| `SignaturesService.read` | 1 | `SignaturesService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/signatures/signatures.service.ts:60` |
| `SignaturesService.map(…)` | 1 | `SignaturesService.readParameter` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/signatures/signatures.service.ts:70` |
| `AddressDepthService.isLowerBound` | 1 | `AddressDepthService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/address-depth.service.ts:66` |
| `AddressDepthService.step` | 1 | `AddressDepthService.follow` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/address-depth.service.ts:74` |
| `AddressDepthService.traverse` | 1 | `AddressDepthService.step` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/address-depth.service.ts:134` |
| `AddressDepthService.map(…)` | 1 | `AddressDepthService.toStack` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/address-depth.service.ts:173` |
| `AddressDepthService.map(…)` | 1 | `AddressDepthService.toStack` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/measurement/address-depth.service.ts:196` |
| `TagsService.getTagSymbol` | 1 | `TagsService.find(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:24` |
| `TagsService.some(…)` | 1 | `TagsService.isReactDeclaration` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:99` |
| `TagsService.resolveLazyComponent` | 1 | `TagsService.resolveComponentSymbol` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:213` |
| `RenderSitesService.some(…)` | 1 | `RenderSitesService.hasJsx` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:50` |
| `RenderSitesService.forEachChild(…)` | 1 | `RenderSitesService.hasJsx` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:101` |
| `RenderSitesService.isChildrenIdentifier` | 1 | `RenderSitesService.isNameOrTagName` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:123` |
| `RenderSitesService.readRenderBranchExpression` | 1 | `RenderSitesService.isLogicalOperator` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:241` |
| `RenderSitesService.resolveVariableCallable` | 1 | `RenderSitesService.resolveClassRender` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-sites/render-sites.service.ts:419` |
| `TreeAttachmentService.attachChildren` | 1 | `TreeAttachmentService.findSlotPath` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/modules/tree-attachment/tree-attachment.service.ts:68` |
| `RenderMeasurementTreeService.componentLeaf` | 1 | `RenderMeasurementTreeService.emptySummary` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:128` |
| `RenderMeasurementTreeService.prependFrame` | 1 | `RenderMeasurementTreeService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:414` |
| `RenderMeasurementTreeService.measureComponent` | 1 | `RenderMeasurementTreeService.measureComponentSummary` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/modules/render-measurement-tree/render-measurement-tree.service.ts:434` |
| `RenderMeasurementContextService.buildGraph` | 1 | `RenderMeasurementContextService.collect` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/render-measurement-context.service.ts:44` |
| `RenderMeasurementContextService.collect` | 1 | `RenderMeasurementContextService.addEdge` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/render-measurement-context.service.ts:51` |
| `RenderMeasurementService.toFindings` | 1 | `RenderMeasurementService.filter(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/render-measurement/render-measurement.service.ts:42` |

</details>
<!-- callidescope:end -->
