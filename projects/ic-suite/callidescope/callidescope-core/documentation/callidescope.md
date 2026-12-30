<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 397 |
| Files | 118 |
| Calls traced | 473 |
| Call stacks | 10 |
| Deepest stack | 11 |
| Stacks through recursion | 3 |
| Unfollowable calls | 14 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 13 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `GraphService.measureReact`** — depth 11 · orphan-root

```text
🚀 GraphService.measureReact(args: MeasureReactArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/graph.service.ts:55]
   ↳ Measures component and DOM findings below the supplied React roots.
  └─> ReactGraphService.measureGroups(…): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/react-graph.service.ts:34]
     ↳ Builds shared component and DOM contexts once and evaluates each root group.
    └─> ComponentMeasurementService.measureRoot(args: MeasureComponentRootArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service.ts:96]
       ↳ Measures one component root against its project's component limits.
      └─> ComponentTreeService.measureComponent(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:320]
         ↳ Expands a component template and memoizes by children and visited set.
        └─> ComponentTreeService.measureComponentOutput(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:219]
           ↳ Measures template output and routes passed children through its slot.
          └─> ComponentTreeService.combineNodes(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:92]
             ↳ Measures sibling nodes and accumulates their direct component counts.
            └─> ComponentTreeService.measureNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:265]
               ↳ Measures one node, expanding traced components into their templates.
              └─> ComponentTreeService.measureComponentNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:180]
                 ↳ Measures traced, vendored, and recursive component nodes.
                └─> ComponentTreeService.combineFallbackChildren(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:58]
                   ↳ Preserves template roots and marks fallback children as lower-bound paths.
                  └─> ComponentTreeService.buildComponentSummary(…): ComponentNodeSummary [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:31]
                     ↳ Folds one component's own breadth and condensed cycle depth into its output.
                    └─> ComponentTreeService.maximumMetric(…): ComponentMetricValue [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:170]
                       ↳ Selects the larger value and retains the first path when tied.
```

**2. `ComponentMeasurementService.measureComponents`** — depth 10 · orphan-root

```text
🚀 ComponentMeasurementService.measureComponents(args: MeasureReactArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service.ts:75]
   ↳ Measures component depth and breadth across the supplied roots.
  └─> ComponentMeasurementService.measureRoot(args: MeasureComponentRootArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service.ts:96]
     ↳ Measures one component root against its project's component limits.
    └─> ComponentTreeService.measureComponent(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:320]
       ↳ Expands a component template and memoizes by children and visited set.
      └─> ComponentTreeService.measureComponentOutput(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:219]
         ↳ Measures template output and routes passed children through its slot.
        └─> ComponentTreeService.combineNodes(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:92]
           ↳ Measures sibling nodes and accumulates their direct component counts.
          └─> ComponentTreeService.measureNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:265]
             ↳ Measures one node, expanding traced components into their templates.
            └─> ComponentTreeService.measureComponentNode(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:180]
               ↳ Measures traced, vendored, and recursive component nodes.
              └─> ComponentTreeService.combineFallbackChildren(…): ComponentNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:58]
                 ↳ Preserves template roots and marks fallback children as lower-bound paths.
                └─> ComponentTreeService.buildComponentSummary(…): ComponentNodeSummary [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:31]
                   ↳ Folds one component's own breadth and condensed cycle depth into its output.
                  └─> ComponentTreeService.maximumMetric(…): ComponentMetricValue [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:170]
                     ↳ Selects the larger value and retains the first path when tied.
```

**3. `DomMeasurementService.measureDom`** — depth 10 · orphan-root

```text
🚀 DomMeasurementService.measureDom(args: MeasureReactArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service.ts:88]
   ↳ Measures DOM depth, breadth, and unresolved paths across the supplied roots.
  └─> DomMeasurementService.measureRoot(args: MeasureDomRootArguments): ReactResult[] [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service.ts:109]
     ↳ Measures one component root against its project's DOM limits.
    └─> DomTreeService.measureComponent(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:317]
       ↳ Expands a component template's DOM output and memoizes by children and cycle path.
      └─> DomTreeService.measureComponentOutput(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:179]
         ↳ Measures template output and routes passed children through its slot.
        └─> DomTreeService.combineNodes(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:66]
           ↳ Measures sibling nodes and accumulates their direct DOM counts.
          └─> DomTreeService.measureNode(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:225]
             ↳ Measures one JSX node, expanding traced components into their DOM output.
            └─> DomTreeService.measureComponentNode(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:142]
               ↳ Measures traced, vendored, and recursive component nodes for DOM output.
              └─> DomTreeService.combineFallbackChildren(…): DomNodeSummary (cycle) [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:31]
                 ↳ Preserves template roots and marks fallback children as lower-bound paths.
                └─> ComponentChildrenService.attachChildren(…): { found: boolean; roots: readonly ReactNode[]; } [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-children/component-children.service.ts:68]
                   ↳ Attaches children at the selected slot, preserving other node identities.
                  └─> ComponentChildrenService.findSlotPath(…): readonly ComponentChildrenPathSegment[] | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-children/component-children.service.ts:23]
                     ↳ Finds the slot by identity without recursing through the template tree.
```

<details>
<summary>7 more call stacks</summary>

**4. `ProgramService.resolveProjectFiles`** — depth ≥ 5 · orphan-root

```text
🚀 ProgramService.resolveProjectFiles(project: WorkspaceProject): readonly string[] [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:243]
  └─> ProgramService.buildProgram(args: { project: WorkspaceProject; workspaceRoot: string; }): ProjectProgram [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:103]
     ↳ Builds one project's program, checker, and owned-file set.
    └─> CompilerHostService.createHost(args: { options: ts.CompilerOptions; workspaceRoot: string; }): ts.CompilerHost [projects/ic-suite/callidescope/callidescope-core/src/modules/program/compiler-host.service.ts:99]
       ↳ Creates a compiler host that reuses parsed source files. `setParentNodes` is on because the package reads…
      └─> CompilerHostService.resolveModuleCache(options: ts.CompilerOptions, workspaceRoot: string): ts.ModuleResolutionCache [projects/ic-suite/callidescope/callidescope-core/src/modules/program/compiler-host.service.ts:63]
         ↳ Returns the module resolution cache for one working directory.
        └─> CompilerHostService.createModuleResolutionCache(…)(fileName: string): string [projects/ic-suite/callidescope/callidescope-core/src/modules/program/compiler-host.service.ts:75]
```

**5. `CallablesService.visit`** — depth 5 · orphan-root

```text
🚀 CallablesService.visit(node: ts.Node): void [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:49]
  └─> CallablesService.describe(args: DescribeCallableArguments): DiscoveredCallable [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:117]
     ↳ Turns one declaration into a fully described node.
    └─> CallableIdentityService.readDisplayName(declaration: CallableDeclaration): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:119]
       ↳ Builds the qualified name a report prints for a callable.
      └─> CallableIdentityService.readMemberName(declaration: CallableDeclaration): string [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:181]
         ↳ Reads the member name, falling back to the shape it was written in.
        └─> CallableIdentityService.readBindingName(node: ts.Node): string | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:47]
           ↳ Reads the name a property, variable, or parameter declaration binds.
```

**6. `FileFilterService.isExcluded`** — depth ≥ 4 · orphan-root

```text
🚀 FileFilterService.isExcluded(workspaceRelativePath: string): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:152]
  └─> FileFilterService.isExcludedByOwningProject(…): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:46]
     ↳ True when the project owning a file excludes it with its own glob, matched relative to that project's root.
    └─> WorkspaceService.resolveOwningProject(…): WorkspaceProject | undefined [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:225]
       ↳ Names the traced project whose root most narrowly contains a file, or `undefined` when none does.
      └─> WorkspaceService.isContainedByRoot(args: { root: string; workspaceRelativePath: string; }): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:105]
         ↳ True when a project's root is a path-segment prefix of a file's path; the empty root contains every file.
```

**7. `ProgramService.get checker`** — depth 3 · orphan-root

```text
🚀 ProgramService.get checker(): ts.TypeChecker [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:137]
  └─> ProgramService.open(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:123]
    └─> ProgramService.create(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:113]
```

**8. `ProgramService.get program`** — depth 3 · orphan-root

```text
🚀 ProgramService.get program(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:145]
  └─> ProgramService.open(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:123]
    └─> ProgramService.create(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:113]
```

**9. `ProgramService.withChecker`** — depth ≥ 3 · orphan-root

```text
🚀 ProgramService.withChecker<Result>(use: (checker: ts.TypeChecker) => Result): Result [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:150]
  └─> ProgramService.open(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:123]
    └─> ProgramService.create(): ts.Program [projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:113]
```

**10. `FileFilterService.isExcluded`** — depth 2 · orphan-root

```text
🚀 FileFilterService.isExcluded(workspaceRelativePath: string): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:134]
  └─> FileFilterService.some(…)(glob: string): boolean [projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:136]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CallablesService.describe` | 8 | `CallableIdentityService.readDisplayName`, `CallableIdentityService.readEnclosingTypeName`, `CallableIdentityService.buildId`, `CallableIdentityService.isExported`, `CallableIdentityService.readKind`, `CallableIdentityService.readLocation`, `CallableIdentityService.readMemberName`, `CallableIdentityService.countStatements` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:117` |
| `CallidescopeService.discoverCallables` | 8 | `CallidescopeService.discoverPrograms`, `CallidescopeService.map(…)`, `CallidescopeService.loadProjectDeclarations`, `CallidescopeService.indexClasses`, `CallablesService.collect`, `FileFilterService.buildProjectFileFilter`, `CallidescopeService.map(…)`, `CallidescopeService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:123` |
| `CallidescopeService.analyze` | 8 | `GraphService.assembleCallables`, `EntriesService.resolve`, `CallidescopeService.buildReactRootGroups`, `GraphService.measureReactCollection`, `ReportBuilderService.build`, `CallidescopeService.filter(…)`, `CallidescopeService.readMaximumDepth`, `CallidescopeService.findFindings` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:328` |

<details>
<summary>210 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `EdgesService.buildSiteEdges` | 7 | `EdgesService.collectCallbackEdges`, `EdgesService.resolveSite`, `EdgesService.filter(…)`, `EdgesService.filter(…)`, `EdgesService.map(…)`, `EdgesService.filter(…)`, `EdgesService.readLocation` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:55` |
| `LimitsService.list` | 7 | `ConfigurationService.loadConfigurationFile`, `readRejection`, `LimitsService.discoverProjects`, `ConfigurationService.loadProjectConfigurations`, `ConfigurationService.resolveLimits`, `LimitsService.toWorkspaceRows`, `LimitsService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:121` |
| `SymbolResolutionService.resolveSymbol` | 6 | `SymbolResolutionService.unwrapAlias`, `SymbolResolutionService.every(…)`, `SymbolResolutionService.readBodied`, `SymbolResolutionService.readResolution`, `SymbolResolutionService.find(…)`, `SymbolResolutionService.resolveThroughHierarchy` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:153` |
| `CallidescopeService.loadProjectDeclarations` | 6 | `ConfigurationService.loadProjectConfigurations`, `CallidescopeService.map(…)`, `CallidescopeService.map(…)`, `CallidescopeService.filter(…)`, `ConfigurationService.resolveLimits`, `CallidescopeService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:261` |
| `WorkspaceService.discoverProjects` | 5 | `WorkspaceService.map(…)`, `WorkspaceService.findAllProjectDirectories`, `WorkspaceService.isExcludedProject`, `ProgramConfigurationError.constructor`, `WorkspaceService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:152` |
| `ProgramService.assignOwnership` | 5 | `ProgramService.toRealPath`, `ProgramService.map(…)`, `WorkspaceService.toWorkspaceRelative`, `WorkspaceService.resolveOwningProject`, `ProgramService.find(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:52` |
| `EntriesService.resolve` | 5 | `EntriesService.toRules`, `EntriesService.map(…)`, `EntriesService.classifyEveryCallable`, `EntriesService.rootDeclaredAddresses`, `EntriesService.promoteOrphans` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:279` |
| `CallidescopeService.discoverPrograms` | 5 | `FileFilterService.buildFileFilter`, `ConfigurationService.requireProjectTsconfigPath`, `WorkspaceService.discoverProjects`, `ProgramService.buildPrograms`, `CallidescopeService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:182` |
| `ProgramService.buildProgram` | 4 | `ProgramService.parseConfiguration`, `CompilerHostService.createHost`, `ProgramService.create`, `ProgramService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:103` |
| `CallableAddressService.resolve` | 4 | `CallableAddressService.parseAddress`, `CallableAddressService.describeInvalidAddress`, `CallableAddressService.findMatches`, `CallableAddressService.toCandidates` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:207` |
| `ClassesService.resolveImplementations` | 4 | `ClassesService.collectDerived`, `ClassesService.filter(…)`, `ClassesService.filterAssignable`, `ClassesService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:190` |
| `CallableGraphService.assemble` | 4 | `CallableGraphService.indexEdges`, `StronglyConnectedComponentsService.condense`, `CallableBreadthService.measure`, `GraphDepthService.measure` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-graph/callable-graph.service.ts:52` |
| `TagsService.isIntrinsicElement` | 4 | `TagsService.getTagSymbol`, `TagsService.resolveSymbol`, `TagsService.some(…)`, `TagsService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/modules/tags/tags.service.ts:48` |
| `TagsService.classifyTag` | 4 | `TagsService.isReactFragment`, `TagsService.isIntrinsicElement`, `TagsService.resolveComponentSymbol`, `TagsService.getTagSymbol` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/modules/tags/tags.service.ts:309` |
| `ComponentGraphService.buildContext` | 4 | `ComponentGraphService.buildComponentGraph`, `StronglyConnectedComponentsService.condense`, `GraphDepthService.measure`, `ComponentGraphService.findCyclicComponents` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-graph/component-graph.service.ts:135` |
| `ComponentTreeService.measureComponentOutput` | 4 | `ComponentTreeService.markLowerBound`, `ComponentTreeService.combineNodes`, `ComponentTreeService.combineFallbackChildren`, `ComponentChildrenService.attachChildren` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:219` |
| `DomTreeService.measureComponentOutput` | 4 | `DomTreeService.markLowerBound`, `DomTreeService.combineNodes`, `DomTreeService.combineFallbackChildren`, `ComponentChildrenService.attachChildren` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:179` |
| `DomTreeService.measureNode` | 4 | `DomTreeService.combineNodes`, `DomTreeService.prependFrame`, `DomTreeService.maximumMetric`, `DomTreeService.measureComponentNode` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:225` |
| `ReactGraphService.measureGroups` | 4 | `ComponentGraphService.buildContext`, `DomGraphService.buildContext`, `ComponentMeasurementService.measureRoot`, `DomMeasurementService.measureRoot` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/react-graph.service.ts:34` |
| `DocumentationService.read` | 4 | `DocumentationService.readSymbol`, `DocumentationService.readSummary`, `DocumentationService.filter(…)`, `DocumentationService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/modules/callable-paths/modules/documentation/documentation.service.ts:65` |
| `ReportBuilderService.buildStacks` | 4 | `CallablePathsService.prepareText`, `ReportBuilderService.flatMap(…)`, `ReportBuilderService.readDepth`, `CallablePathsService.buildDeepestPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:90` |
| `ReportBuilderService.buildSummary` | 4 | `ReportBuilderService.filter(…)`, `ReportBuilderService.filter(…)`, `ReportBuilderService.reduce(…)`, `ReportBuilderService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:151` |
| `ReportBuilderService.build` | 4 | `ReportBuilderService.buildStacks`, `ReportBuilderService.buildCallableBreadths`, `ReportBuilderService.countReactResultsByProject`, `ReportBuilderService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:234` |
| `AddressLookupService.buildBreadth` | 4 | `AddressLookupService.identifyAddresses`, `CallableBreadthService.describeDirectCalls`, `AddressProblemsError.constructor`, `AddressReportService.renderBreadthReports` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:56` |
| `LimitsService.discoverProjects` | 4 | `FileFilterService.buildFileFilter`, `LimitsService.map(…)`, `WorkspaceService.discoverProjects`, `ConfigurationService.requireProjectTsconfigPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:49` |
| `RunService.render` | 4 | `RunService.joinUnresolvedDescriptions`, `RunService.map(…)`, `OutputJsonService.buildReport`, `RunService.renderMarkdown` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:208` |
| `ProgramService.parseConfiguration` | 3 | `ProgramService.readJsonConfigFile(…)`, `ProgramConfigurationError.constructor`, `ProgramService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:172` |
| `ProgramService.buildPrograms` | 3 | `WorkspaceService.walkImportedProjectClosure`, `ProgramService.toSorted(…)`, `ProgramService.assignOwnership` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:235` |
| `CallablesService.collectFromProgram` | 3 | `CallablesService.readOwnedPath`, `WorkspaceService.isTestFile`, `CallablesService.collectFromFile` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:72` |
| `CallableAddressService.describeCandidates` | 3 | `CallableAddressService.countCandidatesByLine`, `CallableAddressService.some(…)`, `CallableAddressService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:158` |
| `CallableAddressService.listAddresses` | 3 | `CallableAddressService.toAddress`, `CallableAddressService.map(…)`, `CallableAddressService.toSorted(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:184` |
| `ClassesService.indexProgram` | 3 | `ExternalService.isExternal`, `ClassesService.indexMembers`, `ClassesService.indexHeritage` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:168` |
| `StronglyConnectedComponentsService.condense` | 3 | `StronglyConnectedComponentsService.openNode`, `StronglyConnectedComponentsService.step`, `StronglyConnectedComponentsService.buildSuccessors` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/strongly-connected-components/strongly-connected-components.service.ts:172` |
| `TagsService.isReactFragment` | 3 | `TagsService.resolveSymbol`, `TagsService.getTagSymbol`, `TagsService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/modules/tags/tags.service.ts:92` |
| `TagsService.resolveComponentExpression` | 3 | `TagsService.readReactWrapper`, `TagsService.resolveLazyComponent`, `TagsService.resolveComponentSymbol` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/modules/tags/tags.service.ts:130` |
| `TagsService.resolveComponentSymbol` | 3 | `TagsService.resolveSymbol`, `TagsService.isNodeModuleDeclaration`, `TagsService.unwrapComponent` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/modules/tags/tags.service.ts:177` |
| `TagsService.unwrapComponent` | 3 | `TagsService.readReactWrapper`, `TagsService.resolveLazyComponent`, `TagsService.resolveComponentExpression` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/modules/tags/tags.service.ts:263` |
| `ComponentTemplatesService.readJsxFrame` | 3 | `ComponentTemplatesService.isJsxNode`, `ComponentTemplatesService.readReactNode`, `ComponentTemplatesService.isChildrenExpression` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:271` |
| `EdgesService.collectCallbackEdges` | 3 | `EdgesService.map(…)`, `EdgesService.filter(…)`, `EdgesService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:123` |
| `ComponentTreeService.combineFallbackChildren` | 3 | `ComponentTreeService.combineNodes`, `ComponentTreeService.markLowerBound`, `ComponentTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:58` |
| `ComponentTreeService.combineNodes` | 3 | `ComponentTreeService.emptySummary`, `ComponentTreeService.measureNode`, `ComponentTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:92` |
| `ComponentTreeService.measureComponentNode` | 3 | `ComponentTreeService.componentLeaf`, `ComponentTreeService.measureComponent`, `ComponentTreeService.prependFrame` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:180` |
| `ComponentTreeService.measureNode` | 3 | `ComponentTreeService.combineNodes`, `ComponentTreeService.prependFrame`, `ComponentTreeService.measureComponentNode` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:265` |
| `DomTreeService.combineFallbackChildren` | 3 | `DomTreeService.combineNodes`, `DomTreeService.markLowerBound`, `DomTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:31` |
| `DomTreeService.combineNodes` | 3 | `DomTreeService.emptySummary`, `DomTreeService.measureNode`, `DomTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:66` |
| `DomTreeService.measureComponentNode` | 3 | `DomTreeService.opaqueLeaf`, `DomTreeService.measureComponent`, `DomTreeService.prependFrame` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:142` |
| `EntriesService.classify` | 3 | `EntriesService.hasConfiguredDecorator`, `EntriesService.isCommandRunnerMethod`, `EntriesService.isBootstrapFunction` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:55` |
| `ReportBuilderService.map(…)` | 3 | `ReportBuilderService.toSorted(…)`, `ReportBuilderService.toSorted(…)`, `ReportBuilderService.buildSummary` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:242` |
| `AddressLookupService.buildDepth` | 3 | `AddressReportService.renderDepthReports`, `AddressLookupService.map(…)`, `AddressLookupService.identifyAddresses` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:98` |
| `AddressLookupService.identifyAddresses` | 3 | `AddressLookupService.resolve`, `AddressLookupService.describeProblem`, `AddressProblemsError.constructor` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:127` |
| `AddressLookupService.locate` | 3 | `ConfigurationService.prepareLookup`, `readRejection`, `CallidescopeService.locate` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:215` |
| `CallableIdentityService.readDisplayName` | 2 | `CallableIdentityService.readMemberName`, `CallableIdentityService.readEnclosingTypeName` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:119` |
| `CallableIdentityService.readMemberName` | 2 | `CallableIdentityService.readBindingName`, `CallableIdentityService.describeCallbackArgument` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:181` |
| `WorkspaceService.findProjectDirectories` | 2 | `WorkspaceService.toWorkspaceRelative`, `WorkspaceService.isExcludedFromScan` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:64` |
| `WorkspaceService.walkImportedProjectClosure` | 2 | `WorkspaceService.resolveOwningProject`, `WorkspaceService.isClosureDestination` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:264` |
| `FileFilterService.isExcludedByOwningProject` | 2 | `WorkspaceService.resolveOwningProject`, `FileFilterService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:46` |
| `CompilerHostService.createHost` | 2 | `CompilerHostService.resolveModuleCache`, `CompilerHostService.memoize` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/compiler-host.service.ts:99` |
| `ProgramService.withChecker` | 2 | `ProgramService.open`, `ProgramService.release` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:150` |
| `ProgramService.readPulledInPaths` | 2 | `ProgramService.toRealPath`, `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:204` |
| `ProgramService.resolveProjectFiles` | 2 | `ProgramService.buildProgram`, `ProgramService.readPulledInPaths` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:243` |
| `CallablesService.visit` | 2 | `CallablesService.isCallableDeclaration`, `CallablesService.describe` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:49` |
| `CallablesService.readOwnedPath` | 2 | `ProgramService.toRealPath`, `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:159` |
| `CallableAddressService.parseAddress` | 2 | `CallableAddressService.parseSymbolPath`, `CallableAddressService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:82` |
| `ClassesService.readMemberDeclarations` | 2 | `ClassesService.filter(…)`, `ClassesService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:138` |
| `GraphDepthService.measure` | 2 | `GraphDepthService.combine`, `GraphDepthService.hasUnresolved` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/graph-depth/graph-depth.service.ts:93` |
| `StronglyConnectedComponentsService.finishFrame` | 2 | `StronglyConnectedComponentsService.closeNode`, `StronglyConnectedComponentsService.liftLowLink` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/strongly-connected-components/strongly-connected-components.service.ts:57` |
| `StronglyConnectedComponentsService.step` | 2 | `StronglyConnectedComponentsService.finishFrame`, `StronglyConnectedComponentsService.visitSuccessor` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/strongly-connected-components/strongly-connected-components.service.ts:104` |
| `StronglyConnectedComponentsService.visitSuccessor` | 2 | `StronglyConnectedComponentsService.openNode`, `StronglyConnectedComponentsService.liftLowLink` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/strongly-connected-components/strongly-connected-components.service.ts:127` |
| `CallableGraphService.indexEdges` | 2 | `CallableGraphService.append`, `CallableGraphService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-graph/callable-graph.service.ts:79` |
| `TagsService.readReactWrapper` | 2 | `TagsService.resolveSymbol`, `TagsService.isReactDeclaration` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/modules/tags/tags.service.ts:110` |
| `ComponentTemplatesService.appendChildren` | 2 | `ComponentTemplatesService.isLogicalOperator`, `ComponentTemplatesService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:40` |
| `ComponentTemplatesService.hasJsx` | 2 | `ComponentTemplatesService.isJsxNode`, `ComponentTemplatesService.forEachChild(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:101` |
| `ComponentTemplatesService.isChildrenExpression` | 2 | `ComponentTemplatesService.isChildrenIdentifier`, `ComponentTemplatesService.isReactChildrenExpression` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:111` |
| `ComponentTemplatesService.isChildrenIdentifier` | 2 | `ComponentTemplatesService.isNameOrTagName`, `ComponentTemplatesService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:132` |
| `ComponentTemplatesService.isReactChildBranchExpression` | 2 | `ComponentTemplatesService.readReactBranchExpression`, `ComponentTemplatesService.isReactJsxExpression` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:209` |
| `ComponentTemplatesService.isReactChildrenExpression` | 2 | `ComponentTemplatesService.isReactJsxExpression`, `ComponentTemplatesService.isReactChildBranchExpression` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:239` |
| `ComponentTemplatesService.readReactNode` | 2 | `TagsService.classifyTag`, `ComponentTemplatesService.resolveTargetId` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:328` |
| `ComponentTemplatesService.resolveCallableDeclaration` | 2 | `ComponentTemplatesService.resolveClassComponent`, `ComponentTemplatesService.resolveVariableCallable` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:372` |
| `ComponentTemplatesService.resolveTargetId` | 2 | `ComponentTemplatesService.resolveCallableDeclaration`, `CallableIdentityService.buildId` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:400` |
| `ComponentTemplatesService.collectTemplate` | 2 | `ComponentTemplatesService.readJsxFrame`, `ComponentTemplatesService.appendChildren` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:454` |
| `CallSitesService.visit` | 2 | `CallSitesService.isNestedBody`, `CallSitesService.readFunctionArguments` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/call-sites/call-sites.service.ts:61` |
| `SymbolResolutionService.resolveThroughHierarchy` | 2 | `SymbolResolutionService.readOwner`, `ClassesService.resolveImplementations` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:202` |
| `SymbolResolutionService.resolve` | 2 | `SymbolResolutionService.readCalleeName`, `SymbolResolutionService.resolveSymbol` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:252` |
| `EdgesService.readLocation` | 2 | `WorkspaceService.toWorkspaceRelative`, `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:168` |
| `EdgesService.resolveCallableId` | 2 | `WorkspaceService.toWorkspaceRelative`, `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:191` |
| `EdgesService.resolveSite` | 2 | `SymbolResolutionService.resolveConstructor`, `SymbolResolutionService.resolve` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:215` |
| `EdgesService.build` | 2 | `CallSitesService.collect`, `EdgesService.buildSiteEdges` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:240` |
| `ComponentGraphService.buildComponentGraph` | 2 | `ComponentGraphService.collect`, `ComponentGraphService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-graph/component-graph.service.ts:46` |
| `ComponentTreeService.measureComponent` | 2 | `ComponentTreeService.measureComponentOutput`, `ComponentTreeService.buildComponentSummary` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:320` |
| `ComponentMeasurementService.measureComponents` | 2 | `ComponentGraphService.buildContext`, `ComponentMeasurementService.measureRoot` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service.ts:75` |
| `ComponentMeasurementService.measureRoot` | 2 | `ComponentTreeService.measureComponent`, `ComponentMeasurementService.toFindings` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service.ts:96` |
| `DomGraphService.buildGraph` | 2 | `DomGraphService.collect`, `DomGraphService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-graph/dom-graph.service.ts:43` |
| `DomGraphService.buildContext` | 2 | `DomGraphService.buildGraph`, `StronglyConnectedComponentsService.condense` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-graph/dom-graph.service.ts:89` |
| `DomTreeService.measureComponent` | 2 | `DomTreeService.measureComponentOutput`, `DomTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:317` |
| `DomMeasurementService.measureDom` | 2 | `DomGraphService.buildContext`, `DomMeasurementService.measureRoot` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service.ts:88` |
| `DomMeasurementService.measureRoot` | 2 | `DomTreeService.measureComponent`, `DomMeasurementService.toFindings` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service.ts:109` |
| `GraphService.assembleCallables` | 2 | `CallableGraphService.assemble`, `EdgesService.build` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/graph.service.ts:40` |
| `GraphService.measureReactCollection` | 2 | `ComponentTemplatesService.collectTemplate`, `ReactGraphService.measureGroups` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/graph.service.ts:69` |
| `CallablePathsService.withChecker(…)` | 2 | `DocumentationService.read`, `SignaturesService.read` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:67` |
| `CallablePathsService.buildDeepestPath` | 2 | `CallablePathsService.map(…)`, `CallablePathsService.listDeepestPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:84` |
| `CallableDepthService.toStack` | 2 | `CallablePathsService.buildFrame`, `CallableDepthService.isLowerBound` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/callable-depth.service.ts:102` |
| `CallableDepthService.buildDownwardStacks` | 2 | `CallableDepthService.traverse`, `CallableDepthService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/callable-depth.service.ts:167` |
| `CallableDepthService.buildUpwardStacks` | 2 | `CallableDepthService.traverse`, `CallableDepthService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/callable-depth.service.ts:190` |
| `EntriesService.classifyEveryCallable` | 2 | `EntriesService.classify`, `EntriesService.readRules` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:90` |
| `EntriesService.hasConfiguredDecorator` | 2 | `EntriesService.some(…)`, `EntriesService.readDecoratorNames` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:105` |
| `EntriesService.rootDeclaredAddresses` | 2 | `EntriesService.listDeclaringConfigurations`, `EntriesService.rootDeclaredAddress` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:238` |
| `ReportBuilderService.buildCallableBreadths` | 2 | `ReportBuilderService.flatMap(…)`, `ReportBuilderService.withChecker(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:40` |
| `ReportBuilderService.flatMap(…)` | 2 | `ReportBuilderService.map(…)`, `CallablePathsService.listDeepestPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:98` |
| `CallidescopeService.findFindings` | 2 | `ProjectReportsService.findDeepStacks`, `ProjectReportsService.findWideCallables` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:235` |
| `CallidescopeService.indexClasses` | 2 | `ExternalService.configure`, `ClassesService.build` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:246` |
| `CallidescopeService.locate` | 2 | `CallidescopeService.discoverCallables`, `GraphService.assembleCallables` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:414` |
| `CallidescopeService.trace` | 2 | `CallidescopeService.discoverCallables`, `CallidescopeService.analyze` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:428` |
| `AddressLookupService.map(…)` | 2 | `CallableDepthService.buildDownwardStacks`, `CallableDepthService.buildUpwardStacks` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:106` |
| `AddressLookupService.renderBreadth` | 2 | `AddressLookupService.rejectProblems(…)`, `AddressLookupService.rejectProblems` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:264` |
| `AddressLookupService.renderDepth` | 2 | `AddressLookupService.rejectProblems(…)`, `AddressLookupService.rejectProblems` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:275` |
| `RunService.prepareRun` | 2 | `ConfigurationService.resolveFormatOption`, `ConfigurationService.prepareRun` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:103` |
| `RunService.plan` | 2 | `ConfigurationService.loadConfigurationFile`, `RunService.rejectRefusal` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:168` |
| `RunService.prepare` | 2 | `RunService.prepareRun`, `RunService.rejectRefusal` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:195` |
| `RunService.sync` | 2 | `ConfigurationService.touchesFiles`, `WriteDestinationsService.syncDestinations` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:275` |
| `CallableIdentityService.isExported` | 1 | `CallableIdentityService.findAncestor(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:99` |
| `CallableIdentityService.readEnclosingTypeName` | 1 | `CallableIdentityService.findAncestor(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:127` |
| `CallableIdentityService.readKind` | 1 | `CallableIdentityService.readBoundKind` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callable-identity.service.ts:140` |
| `WorkspaceService.findAllProjectDirectories` | 1 | `WorkspaceService.findProjectDirectories` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:43` |
| `WorkspaceService.isExcludedProject` | 1 | `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:131` |
| `WorkspaceService.map(…)` | 1 | `WorkspaceService.toWorkspaceRelative` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:155` |
| `WorkspaceService.resolveOwningProject` | 1 | `WorkspaceService.isContainedByRoot` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/workspace.service.ts:225` |
| `FileFilterService.buildFileFilter` | 1 | `FileFilterService.listIgnoredFiles` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:110` |
| `FileFilterService.isExcluded` | 1 | `FileFilterService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:134` |
| `FileFilterService.isExcluded` | 1 | `FileFilterService.isExcludedByOwningProject` | `projects/ic-suite/callidescope/callidescope-core/src/modules/workspace/file-filter.service.ts:152` |
| `CompilerHostService.resolveModuleCache` | 1 | `CompilerHostService.createModuleResolutionCache(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/compiler-host.service.ts:63` |
| `ProgramService.open` | 1 | `ProgramService.create` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:123` |
| `ProgramService.get checker` | 1 | `ProgramService.open` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:137` |
| `ProgramService.map(…)` | 1 | `ProgramService.toRealPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:143` |
| `ProgramService.get program` | 1 | `ProgramService.open` | `projects/ic-suite/callidescope/callidescope-core/src/modules/program/program.service.ts:145` |
| `CallablesService.collect` | 1 | `CallablesService.collectFromProgram` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/callables.service.ts:183` |
| `CallableAddressService.toCandidates` | 1 | `CallableAddressService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:130` |
| `CallableAddressService.map(…)` | 1 | `CallableAddressService.toAddress` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callables/modules/callable-address/callable-address.service.ts:195` |
| `ExternalService.isExternal` | 1 | `ExternalService.computeVerdict` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/modules/external/external.service.ts:59` |
| `ClassesService.filterAssignable` | 1 | `ClassesService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:76` |
| `ClassesService.build` | 1 | `ClassesService.indexProgram` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:161` |
| `ClassesService.flatMap(…)` | 1 | `ClassesService.readMemberDeclarations` | `projects/ic-suite/callidescope/callidescope-core/src/modules/classes/classes.service.ts:218` |
| `CallableBreadthService.describeDirectCalls` | 1 | `CallableBreadthService.toReferences` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-breadth/callable-breadth.service.ts:59` |
| `GraphDepthService.combine` | 1 | `GraphDepthService.foldSuccessors` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/graph-depth/graph-depth.service.ts:29` |
| `GraphDepthService.hasUnresolved` | 1 | `GraphDepthService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/graph-depth/graph-depth.service.ts:81` |
| `StronglyConnectedComponentsService.buildSuccessors` | 1 | `StronglyConnectedComponentsService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/strongly-connected-components/strongly-connected-components.service.ts:148` |
| `TagsService.getTagSymbol` | 1 | `TagsService.find(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/modules/tags/tags.service.ts:28` |
| `TagsService.some(…)` | 1 | `TagsService.isReactDeclaration` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/modules/tags/tags.service.ts:103` |
| `TagsService.resolveLazyComponent` | 1 | `TagsService.resolveComponentSymbol` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/modules/tags/tags.service.ts:217` |
| `ComponentTemplatesService.some(…)` | 1 | `ComponentTemplatesService.hasJsx` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:53` |
| `ComponentTemplatesService.forEachChild(…)` | 1 | `ComponentTemplatesService.hasJsx` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:104` |
| `ComponentTemplatesService.some(…)` | 1 | `ComponentTemplatesService.isComponentChildrenDeclaration` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:147` |
| `ComponentTemplatesService.readReactBranchExpression` | 1 | `ComponentTemplatesService.isLogicalOperator` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:304` |
| `ComponentTemplatesService.resolveClassComponent` | 1 | `ComponentTemplatesService.find(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:387` |
| `ComponentTemplatesService.resolveVariableCallable` | 1 | `ComponentTemplatesService.resolveClassComponent` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/component-templates/component-templates.service.ts:432` |
| `CallSitesService.readFunctionArguments` | 1 | `CallSitesService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/call-sites/call-sites.service.ts:41` |
| `CallSitesService.collect` | 1 | `CallSitesService.visit` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/call-sites/call-sites.service.ts:53` |
| `SymbolResolutionService.readBodied` | 1 | `SymbolResolutionService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:82` |
| `SymbolResolutionService.filter(…)` | 1 | `SymbolResolutionService.isBodyCarrying` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:85` |
| `SymbolResolutionService.every(…)` | 1 | `ExternalService.isExternal` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:168` |
| `SymbolResolutionService.find(…)` | 1 | `SymbolResolutionService.isAbstractMember` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service.ts:188` |
| `EdgesService.filter(…)` | 1 | `ExternalService.isExternal` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:73` |
| `EdgesService.map(…)` | 1 | `EdgesService.resolveCallableId` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:76` |
| `EdgesService.filter(…)` | 1 | `EdgesService.isExcludedCallee` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:85` |
| `EdgesService.map(…)` | 1 | `EdgesService.resolveCallableId` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:130` |
| `EdgesService.map(…)` | 1 | `EdgesService.readLocation` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:138` |
| `EdgesService.isExcludedCallee` | 1 | `EdgesService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/edges/edges.service.ts:154` |
| `ComponentGraphService.collect` | 1 | `ComponentGraphService.addEdge` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-graph/component-graph.service.ts:54` |
| `ComponentChildrenService.attachChildren` | 1 | `ComponentChildrenService.findSlotPath` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-children/component-children.service.ts:68` |
| `ComponentTreeService.buildComponentSummary` | 1 | `ComponentTreeService.maximumMetric` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service.ts:31` |
| `DomGraphService.collect` | 1 | `DomGraphService.addEdge` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-graph/dom-graph.service.ts:49` |
| `DomTreeService.prependFrame` | 1 | `DomTreeService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service.ts:296` |
| `DomMeasurementService.toFindings` | 1 | `DomMeasurementService.filter(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service.ts:38` |
| `GraphService.measureReact` | 1 | `ReactGraphService.measureGroups` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/graph.service.ts:55` |
| `SignaturesService.read` | 1 | `SignaturesService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/signatures/signatures.service.ts:63` |
| `SignaturesService.map(…)` | 1 | `SignaturesService.readParameter` | `projects/ic-suite/callidescope/callidescope-core/src/modules/signatures/signatures.service.ts:73` |
| `CallablePathsService.readText` | 1 | `CallablePathsService.withChecker(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:58` |
| `CallablePathsService.map(…)` | 1 | `CallablePathsService.buildFrame` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:90` |
| `CallablePathsService.buildFrame` | 1 | `CallablePathsService.readText` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:99` |
| `CallablePathsService.listDeepestPath` | 1 | `CallablePathsService.orderMembers` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:119` |
| `CallablePathsService.prepareText` | 1 | `CallablePathsService.readText` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service.ts:159` |
| `CallableDepthService.isLowerBound` | 1 | `CallableDepthService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/callable-depth.service.ts:68` |
| `CallableDepthService.step` | 1 | `CallableDepthService.follow` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/callable-depth.service.ts:76` |
| `CallableDepthService.traverse` | 1 | `CallableDepthService.step` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/callable-depth.service.ts:138` |
| `CallableDepthService.map(…)` | 1 | `CallableDepthService.toStack` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/callable-depth.service.ts:177` |
| `CallableDepthService.map(…)` | 1 | `CallableDepthService.toStack` | `projects/ic-suite/callidescope/callidescope-core/src/modules/graph/modules/callable-depth/callable-depth.service.ts:200` |
| `EntriesService.isCommandRunnerMethod` | 1 | `EntriesService.hasConfiguredDecorator` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:123` |
| `EntriesService.promoteOrphans` | 1 | `EntriesService.readRules` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:154` |
| `EntriesService.readDecoratorNames` | 1 | `EntriesService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:175` |
| `EntriesService.rootDeclaredAddress` | 1 | `CallableAddressService.resolve` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:207` |
| `EntriesService.map(…)` | 1 | `EntriesService.toRules` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/entries/entries.service.ts:293` |
| `ReportBuilderService.withChecker(…)` | 1 | `SignaturesService.read` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:76` |
| `ReportBuilderService.filter(…)` | 1 | `ReportBuilderService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/report-builder/report-builder.service.ts:168` |
| `CallidescopeService.buildReactRootGroups` | 1 | `CallidescopeService.flatMap(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:77` |
| `CallidescopeService.flatMap(…)` | 1 | `CallidescopeService.some(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:97` |
| `CallidescopeService.readMaximumDepth` | 1 | `CallidescopeService.reduce(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/callidescope.service.ts:318` |
| `AddressLookupService.describeProblem` | 1 | `CallableAddressService.describeCandidates` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:178` |
| `AddressLookupService.listAddresses` | 1 | `CallableAddressService.listAddresses` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:205` |
| `AddressLookupService.rejectProblems(…)` | 1 | `AddressLookupService.buildBreadth` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:268` |
| `AddressLookupService.rejectProblems(…)` | 1 | `AddressLookupService.buildDepth` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:279` |
| `AddressLookupService.resolve` | 1 | `CallableAddressService.resolve` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/address-lookup/address-lookup.service.ts:283` |
| `LimitsService.toProjectRows` | 1 | `LimitsService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:75` |
| `LimitsService.map(…)` | 1 | `LimitsService.toRow` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:80` |
| `LimitsService.toWorkspaceRows` | 1 | `LimitsService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:106` |
| `LimitsService.map(…)` | 1 | `LimitsService.toRow` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:110` |
| `LimitsService.flatMap(…)` | 1 | `LimitsService.toProjectRows` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/limits/limits.service.ts:172` |
| `RunService.describeUnresolvedAddress` | 1 | `CallableAddressService.describeCandidates` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:64` |
| `RunService.joinUnresolvedDescriptions` | 1 | `RunService.map(…)` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:88` |
| `RunService.rejectRefusal` | 1 | `readRejection` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:149` |
| `RunService.map(…)` | 1 | `RunService.describeUnresolvedAddress` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:220` |
| `RunService.renderMarkdown` | 1 | `MarkdownReportService.renderRun` | `projects/ic-suite/callidescope/callidescope-core/src/modules/callidescope/modules/run/run.service.ts:254` |

</details>
<!-- callidescope:end -->
