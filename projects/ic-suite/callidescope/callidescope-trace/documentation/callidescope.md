<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-trace`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 304 |
| Files | 78 |
| Calls traced | 347 |
| Call stacks | 7 |
| Deepest stack | 10 |
| Stacks through recursion | 3 |
| Unfollowable calls | 6 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 11 |
| `maximumCallableBreadth` | 9 |

### Call stacks (depth)

**1. `ComponentMeasurementService.measureComponents`** — depth 10 · orphan-root

```text
🚀 ComponentMeasurementService.measureComponents(args: MeasureReactArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-measurement.service.ts:71]
   ↳ Measures component depth and breadth across the supplied roots.
  └─> ComponentMeasurementService.measureRoot(args: MeasureComponentRootArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-measurement.service.ts:92]
     ↳ Measures one component root against its project's component limits.
    └─> ComponentTreeService.measureComponent(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:324]
       ↳ Expands a component template and memoizes by children and visited set.
      └─> ComponentTreeService.measureComponentOutput(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:223]
         ↳ Measures template output and routes passed children through its slot.
        └─> ComponentTreeService.combineNodes(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:96]
           ↳ Measures sibling nodes and accumulates their direct component counts.
          └─> ComponentTreeService.measureNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:269]
             ↳ Measures one node, expanding traced components into their templates.
            └─> ComponentTreeService.measureComponentNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:184]
               ↳ Measures traced, vendored, and recursive component nodes.
              └─> ComponentTreeService.combineFallbackChildren(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:62]
                 ↳ Preserves template roots and marks fallback children as lower-bound paths.
                └─> ComponentTreeService.buildComponentSummary(…): ComponentNodeSummary [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:35]
                   ↳ Folds one component's own breadth and condensed cycle depth into its output.
                  └─> ComponentTreeService.maximumMetric(…): ComponentMetricValue [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:174]
                     ↳ Selects the larger value and retains the first path when tied.
```

**2. `DomMeasurementService.measureDom`** — depth 10 · orphan-root

```text
🚀 DomMeasurementService.measureDom(args: MeasureReactArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-measurement.service.ts:81]
   ↳ Measures DOM depth, breadth, and unresolved paths across the supplied roots.
  └─> DomMeasurementService.measureRoot(args: MeasureDomRootArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-measurement.service.ts:102]
     ↳ Measures one component root against its project's DOM limits.
    └─> DomTreeService.measureComponent(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:322]
       ↳ Expands a component template's DOM output and memoizes by children and cycle path.
      └─> DomTreeService.measureComponentOutput(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:184]
         ↳ Measures template output and routes passed children through its slot.
        └─> DomTreeService.combineNodes(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:71]
           ↳ Measures sibling nodes and accumulates their direct DOM counts.
          └─> DomTreeService.measureNode(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:230]
             ↳ Measures one JSX node, expanding traced components into their DOM output.
            └─> DomTreeService.measureComponentNode(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:147]
               ↳ Measures traced, vendored, and recursive component nodes for DOM output.
              └─> DomTreeService.combineFallbackChildren(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:36]
                 ↳ Preserves template roots and marks fallback children as lower-bound paths.
                └─> ComponentChildrenService.attachChildren(…): { found: boolean; roots: readonly ReactNode[]; } [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-children.service.ts:68]
                   ↳ Attaches children at the selected slot, preserving other node identities.
                  └─> ComponentChildrenService.findSlotPath(…): readonly ComponentChildrenPathSegment[] | undefined [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-children.service.ts:23]
                     ↳ Finds the slot by identity without recursing through the template tree.
```

**3. `GraphService.measureReact`** — depth 10 · orphan-root

```text
🚀 GraphService.measureReact(args: MeasureReactArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/graph.service.ts:65]
   ↳ Measures component and DOM findings below the supplied React roots.
  └─> ComponentMeasurementService.measureRoot(args: MeasureComponentRootArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-measurement.service.ts:92]
     ↳ Measures one component root against its project's component limits.
    └─> ComponentTreeService.measureComponent(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:324]
       ↳ Expands a component template and memoizes by children and visited set.
      └─> ComponentTreeService.measureComponentOutput(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:223]
         ↳ Measures template output and routes passed children through its slot.
        └─> ComponentTreeService.combineNodes(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:96]
           ↳ Measures sibling nodes and accumulates their direct component counts.
          └─> ComponentTreeService.measureNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:269]
             ↳ Measures one node, expanding traced components into their templates.
            └─> ComponentTreeService.measureComponentNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:184]
               ↳ Measures traced, vendored, and recursive component nodes.
              └─> ComponentTreeService.combineFallbackChildren(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:62]
                 ↳ Preserves template roots and marks fallback children as lower-bound paths.
                └─> ComponentTreeService.buildComponentSummary(…): ComponentNodeSummary [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:35]
                   ↳ Folds one component's own breadth and condensed cycle depth into its output.
                  └─> ComponentTreeService.maximumMetric(…): ComponentMetricValue [projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:174]
                     ↳ Selects the larger value and retains the first path when tied.
```

<details>
<summary>4 more call stacks</summary>

**4. `ProgramService.resolveProjectFiles`** — depth ≥ 5 · orphan-root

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

**5. `CallablesService.visit`** — depth 5 · orphan-root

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

**6. `FileFilterService.isExcluded`** — depth ≥ 4 · orphan-root

```text
🚀 FileFilterService.isExcluded(workspaceRelativePath: string): boolean [projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/file-filter.service.ts:152]
  └─> FileFilterService.isExcludedByOwningProject(…): boolean [projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/file-filter.service.ts:46]
     ↳ True when the project owning a file excludes it with its own glob, matched relative to that project's root.
    └─> WorkspaceService.resolveOwningProject(…): WorkspaceProject | undefined [projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:225]
       ↳ Names the traced project whose root most narrowly contains a file, or `undefined` when none does.
      └─> WorkspaceService.isContainedByRoot(args: { root: string; workspaceRelativePath: string; }): boolean [projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:105]
         ↳ True when a project's root is a path-segment prefix of a file's path; the empty root contains every file.
```

**7. `FileFilterService.isExcluded`** — depth 2 · orphan-root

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
<summary>152 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `WorkspaceService.discoverProjects` | 5 | `WorkspaceService.map(…)`, `WorkspaceService.findAllProjectDirectories`, `WorkspaceService.isExcludedProject`, `ProgramConfigurationError.constructor`, `WorkspaceService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/workspace/workspace.service.ts:152` |
| `ProgramService.assignOwnership` | 5 | `ProgramService.toRealPath`, `ProgramService.map(…)`, `WorkspaceService.toWorkspaceRelative`, `WorkspaceService.resolveOwningProject`, `ProgramService.find(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:51` |
| `EntriesService.resolve` | 5 | `EntriesService.toRules`, `EntriesService.map(…)`, `EntriesService.classifyEveryCallable`, `EntriesService.rootDeclaredAddresses`, `EntriesService.promoteOrphans` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:282` |
| `GraphService.measureReactCollection` | 5 | `ComponentTemplatesService.collectTemplate`, `ComponentGraphService.buildContext`, `DomGraphService.buildContext`, `ComponentMeasurementService.measureRoot`, `DomMeasurementService.measureRoot` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/graph.service.ts:95` |
| `AddressService.resolve` | 4 | `AddressService.parseAddress`, `AddressService.describeInvalidAddress`, `AddressService.findMatches`, `AddressService.toCandidates` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/address.service.ts:208` |
| `ClassesService.resolveImplementations` | 4 | `ClassesService.collectDerived`, `ClassesService.filter(…)`, `ClassesService.filterAssignable`, `ClassesService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/classes/classes.service.ts:190` |
| `DocumentationService.read` | 4 | `DocumentationService.readSymbol`, `DocumentationService.readSummary`, `DocumentationService.filter(…)`, `DocumentationService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/documentation/documentation.service.ts:65` |
| `TagsService.isIntrinsicElement` | 4 | `TagsService.getTagSymbol`, `TagsService.resolveSymbol`, `TagsService.some(…)`, `TagsService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:48` |
| `TagsService.classifyTag` | 4 | `TagsService.isReactFragment`, `TagsService.isIntrinsicElement`, `TagsService.resolveComponentSymbol`, `TagsService.getTagSymbol` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:309` |
| `CallableGraphService.assemble` | 4 | `CallableGraphService.indexEdges`, `StronglyConnectedComponentsService.condense`, `CallableBreadthService.measure`, `GraphDepthService.measure` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-graph.service.ts:53` |
| `ComponentGraphService.buildContext` | 4 | `ComponentGraphService.buildComponentGraph`, `StronglyConnectedComponentsService.condense`, `GraphDepthService.measure`, `ComponentGraphService.findCyclicComponents` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-graph.service.ts:130` |
| `ComponentTreeService.measureComponentOutput` | 4 | `ComponentTreeService.markLowerBound`, `ComponentTreeService.combineNodes`, `ComponentTreeService.combineFallbackChildren`, `ComponentChildrenService.attachChildren` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:223` |
| `DomTreeService.measureComponentOutput` | 4 | `DomTreeService.markLowerBound`, `DomTreeService.combineNodes`, `DomTreeService.combineFallbackChildren`, `ComponentChildrenService.attachChildren` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:184` |
| `DomTreeService.measureNode` | 4 | `DomTreeService.combineNodes`, `DomTreeService.prependFrame`, `DomTreeService.maximumMetric`, `DomTreeService.measureComponentNode` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:230` |
| `GraphService.measureReact` | 4 | `ComponentGraphService.buildContext`, `DomGraphService.buildContext`, `ComponentMeasurementService.measureRoot`, `DomMeasurementService.measureRoot` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/graph.service.ts:65` |
| `AddressService.describeCandidates` | 3 | `AddressService.countCandidatesByLine`, `AddressService.some(…)`, `AddressService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/address.service.ts:159` |
| `AddressService.listAddresses` | 3 | `AddressService.toAddress`, `AddressService.map(…)`, `AddressService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/address.service.ts:185` |
| `ProgramService.buildProgram` | 3 | `ProgramService.parseConfiguration`, `CompilerHostService.createHost`, `ProgramService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:102` |
| `ProgramService.parseConfiguration` | 3 | `ProgramService.readJsonConfigFile(…)`, `ProgramConfigurationError.constructor`, `ProgramService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:131` |
| `ProgramService.buildPrograms` | 3 | `WorkspaceService.walkImportedProjectClosure`, `ProgramService.toSorted(…)`, `ProgramService.assignOwnership` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/program/program.service.ts:194` |
| `CallablesService.collectFromProgram` | 3 | `CallablesService.readOwnedPath`, `WorkspaceService.isTestFile`, `CallablesService.collectFromFile` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/callables/callables.service.ts:72` |
| `ClassesService.indexProgram` | 3 | `ExternalService.isExternal`, `ClassesService.indexMembers`, `ClassesService.indexHeritage` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/classes/classes.service.ts:168` |
| `EdgesService.collectCallbackEdges` | 3 | `EdgesService.map(…)`, `EdgesService.filter(…)`, `EdgesService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/edges/edges.service.ts:126` |
| `EntriesService.classify` | 3 | `EntriesService.hasConfiguredDecorator`, `EntriesService.isCommandRunnerMethod`, `EntriesService.isBootstrapFunction` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/entries/entries.service.ts:58` |
| `TagsService.isReactFragment` | 3 | `TagsService.resolveSymbol`, `TagsService.getTagSymbol`, `TagsService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:92` |
| `TagsService.resolveComponentExpression` | 3 | `TagsService.readReactWrapper`, `TagsService.resolveLazyComponent`, `TagsService.resolveComponentSymbol` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:130` |
| `TagsService.resolveComponentSymbol` | 3 | `TagsService.resolveSymbol`, `TagsService.isNodeModuleDeclaration`, `TagsService.unwrapComponent` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:177` |
| `TagsService.unwrapComponent` | 3 | `TagsService.readReactWrapper`, `TagsService.resolveLazyComponent`, `TagsService.resolveComponentExpression` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:263` |
| `StronglyConnectedComponentsService.condense` | 3 | `StronglyConnectedComponentsService.openNode`, `StronglyConnectedComponentsService.step`, `StronglyConnectedComponentsService.buildSuccessors` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/strongly-connected-components.service.ts:172` |
| `ComponentTreeService.combineFallbackChildren` | 3 | `ComponentTreeService.combineNodes`, `ComponentTreeService.markLowerBound`, `ComponentTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:62` |
| `ComponentTreeService.combineNodes` | 3 | `ComponentTreeService.emptySummary`, `ComponentTreeService.measureNode`, `ComponentTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:96` |
| `ComponentTreeService.measureComponentNode` | 3 | `ComponentTreeService.componentLeaf`, `ComponentTreeService.measureComponent`, `ComponentTreeService.prependFrame` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:184` |
| `ComponentTreeService.measureNode` | 3 | `ComponentTreeService.combineNodes`, `ComponentTreeService.prependFrame`, `ComponentTreeService.measureComponentNode` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:269` |
| `ComponentTemplatesService.readJsxFrame` | 3 | `ComponentTemplatesService.isJsxNode`, `ComponentTemplatesService.readReactNode`, `ComponentTemplatesService.isChildrenExpression` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:269` |
| `DomTreeService.combineFallbackChildren` | 3 | `DomTreeService.combineNodes`, `DomTreeService.markLowerBound`, `DomTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:36` |
| `DomTreeService.combineNodes` | 3 | `DomTreeService.emptySummary`, `DomTreeService.measureNode`, `DomTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:71` |
| `DomTreeService.measureComponentNode` | 3 | `DomTreeService.opaqueLeaf`, `DomTreeService.measureComponent`, `DomTreeService.prependFrame` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:147` |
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
| `GraphDepthService.measure` | 2 | `GraphDepthService.combine`, `GraphDepthService.hasUnresolved` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/graph-depth.service.ts:93` |
| `TagsService.readReactWrapper` | 2 | `TagsService.resolveSymbol`, `TagsService.isReactDeclaration` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:110` |
| `StronglyConnectedComponentsService.finishFrame` | 2 | `StronglyConnectedComponentsService.closeNode`, `StronglyConnectedComponentsService.liftLowLink` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/strongly-connected-components.service.ts:57` |
| `StronglyConnectedComponentsService.step` | 2 | `StronglyConnectedComponentsService.finishFrame`, `StronglyConnectedComponentsService.visitSuccessor` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/strongly-connected-components.service.ts:104` |
| `StronglyConnectedComponentsService.visitSuccessor` | 2 | `StronglyConnectedComponentsService.openNode`, `StronglyConnectedComponentsService.liftLowLink` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/strongly-connected-components.service.ts:127` |
| `CallableGraphService.indexEdges` | 2 | `CallableGraphService.append`, `CallableGraphService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-graph.service.ts:80` |
| `ComponentGraphService.buildComponentGraph` | 2 | `ComponentGraphService.collect`, `ComponentGraphService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-graph.service.ts:41` |
| `ComponentTreeService.measureComponent` | 2 | `ComponentTreeService.measureComponentOutput`, `ComponentTreeService.buildComponentSummary` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:324` |
| `ComponentMeasurementService.measureComponents` | 2 | `ComponentGraphService.buildContext`, `ComponentMeasurementService.measureRoot` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-measurement.service.ts:71` |
| `ComponentMeasurementService.measureRoot` | 2 | `ComponentTreeService.measureComponent`, `ComponentMeasurementService.toFindings` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-measurement.service.ts:92` |
| `ComponentTemplatesService.appendChildren` | 2 | `ComponentTemplatesService.isLogicalOperator`, `ComponentTemplatesService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:38` |
| `ComponentTemplatesService.hasJsx` | 2 | `ComponentTemplatesService.isJsxNode`, `ComponentTemplatesService.forEachChild(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:99` |
| `ComponentTemplatesService.isChildrenExpression` | 2 | `ComponentTemplatesService.isChildrenIdentifier`, `ComponentTemplatesService.isReactChildrenExpression` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:109` |
| `ComponentTemplatesService.isChildrenIdentifier` | 2 | `ComponentTemplatesService.isNameOrTagName`, `ComponentTemplatesService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:130` |
| `ComponentTemplatesService.isReactChildBranchExpression` | 2 | `ComponentTemplatesService.readReactBranchExpression`, `ComponentTemplatesService.isReactJsxExpression` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:207` |
| `ComponentTemplatesService.isReactChildrenExpression` | 2 | `ComponentTemplatesService.isReactJsxExpression`, `ComponentTemplatesService.isReactChildBranchExpression` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:237` |
| `ComponentTemplatesService.readReactNode` | 2 | `TagsService.classifyTag`, `ComponentTemplatesService.resolveTargetId` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:326` |
| `ComponentTemplatesService.resolveCallableDeclaration` | 2 | `ComponentTemplatesService.resolveClassComponent`, `ComponentTemplatesService.resolveVariableCallable` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:370` |
| `ComponentTemplatesService.resolveTargetId` | 2 | `ComponentTemplatesService.resolveCallableDeclaration`, `CallableIdentityService.buildId` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:398` |
| `ComponentTemplatesService.collectTemplate` | 2 | `ComponentTemplatesService.readJsxFrame`, `ComponentTemplatesService.appendChildren` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:452` |
| `DomGraphService.buildGraph` | 2 | `DomGraphService.collect`, `DomGraphService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-graph.service.ts:39` |
| `DomGraphService.buildContext` | 2 | `DomGraphService.buildGraph`, `StronglyConnectedComponentsService.condense` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-graph.service.ts:85` |
| `DomTreeService.measureComponent` | 2 | `DomTreeService.measureComponentOutput`, `DomTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:322` |
| `DomMeasurementService.measureDom` | 2 | `DomGraphService.buildContext`, `DomMeasurementService.measureRoot` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-measurement.service.ts:81` |
| `DomMeasurementService.measureRoot` | 2 | `DomTreeService.measureComponent`, `DomMeasurementService.toFindings` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-measurement.service.ts:102` |
| `GraphService.assembleCallables` | 2 | `CallableGraphService.assemble`, `EdgesService.build` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/graph.service.ts:50` |
| `CallablePathsService.buildDeepestPath` | 2 | `CallablePathsService.orderMembers`, `CallablePathsService.buildFrame` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-paths.service.ts:54` |
| `CallablePathsService.buildFrame` | 2 | `DocumentationService.read`, `SignaturesService.read` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-paths.service.ts:93` |
| `CallableDepthService.toStack` | 2 | `CallablePathsService.buildFrame`, `CallableDepthService.isLowerBound` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-depth.service.ts:99` |
| `CallableDepthService.buildDownwardStacks` | 2 | `CallableDepthService.traverse`, `CallableDepthService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-depth.service.ts:164` |
| `CallableDepthService.buildUpwardStacks` | 2 | `CallableDepthService.traverse`, `CallableDepthService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-depth.service.ts:187` |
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
| `GraphDepthService.combine` | 1 | `GraphDepthService.foldSuccessors` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/graph-depth.service.ts:29` |
| `GraphDepthService.hasUnresolved` | 1 | `GraphDepthService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/graph-depth.service.ts:81` |
| `SignaturesService.read` | 1 | `SignaturesService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/signatures/signatures.service.ts:60` |
| `SignaturesService.map(…)` | 1 | `SignaturesService.readParameter` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/signatures/signatures.service.ts:70` |
| `TagsService.getTagSymbol` | 1 | `TagsService.find(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:28` |
| `TagsService.some(…)` | 1 | `TagsService.isReactDeclaration` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:103` |
| `TagsService.resolveLazyComponent` | 1 | `TagsService.resolveComponentSymbol` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/tags/tags.service.ts:217` |
| `StronglyConnectedComponentsService.buildSuccessors` | 1 | `StronglyConnectedComponentsService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/strongly-connected-components.service.ts:148` |
| `CallableBreadthService.describeDirectCalls` | 1 | `CallableBreadthService.toReferences` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-breadth.service.ts:57` |
| `ComponentGraphService.collect` | 1 | `ComponentGraphService.addEdge` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-graph.service.ts:49` |
| `ComponentChildrenService.attachChildren` | 1 | `ComponentChildrenService.findSlotPath` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-children.service.ts:68` |
| `ComponentTreeService.buildComponentSummary` | 1 | `ComponentTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-tree.service.ts:35` |
| `ComponentTemplatesService.some(…)` | 1 | `ComponentTemplatesService.hasJsx` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:51` |
| `ComponentTemplatesService.forEachChild(…)` | 1 | `ComponentTemplatesService.hasJsx` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:102` |
| `ComponentTemplatesService.some(…)` | 1 | `ComponentTemplatesService.isComponentChildrenDeclaration` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:145` |
| `ComponentTemplatesService.readReactBranchExpression` | 1 | `ComponentTemplatesService.isLogicalOperator` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:302` |
| `ComponentTemplatesService.resolveClassComponent` | 1 | `ComponentTemplatesService.find(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:385` |
| `ComponentTemplatesService.resolveVariableCallable` | 1 | `ComponentTemplatesService.resolveClassComponent` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/components/component-templates.service.ts:430` |
| `DomGraphService.collect` | 1 | `DomGraphService.addEdge` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-graph.service.ts:45` |
| `DomTreeService.prependFrame` | 1 | `DomTreeService.map(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-tree.service.ts:301` |
| `DomMeasurementService.toFindings` | 1 | `DomMeasurementService.filter(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/dom/dom-measurement.service.ts:31` |
| `CallableDepthService.isLowerBound` | 1 | `CallableDepthService.some(…)` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-depth.service.ts:65` |
| `CallableDepthService.step` | 1 | `CallableDepthService.follow` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-depth.service.ts:73` |
| `CallableDepthService.traverse` | 1 | `CallableDepthService.step` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-depth.service.ts:135` |
| `CallableDepthService.map(…)` | 1 | `CallableDepthService.toStack` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-depth.service.ts:174` |
| `CallableDepthService.map(…)` | 1 | `CallableDepthService.toStack` | `projects/ic-suite/callidescope/callidescope-trace/src/modules/graph/modules/callables/callable-depth.service.ts:197` |

</details>
<!-- callidescope:end -->
