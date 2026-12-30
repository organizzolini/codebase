<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codependix/codependix-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 327 |
| Files | 85 |
| Calls traced | 406 |
| Call stacks | 9 |
| Deepest stack | 12 |
| Stacks through recursion | 0 |
| Unfollowable calls | 7 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 14 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `BoundaryCheckService.nestjsModules`** — depth ≥ 12 · orphan-root

```text
🚀 BoundaryCheckService.nestjsModules(levelArguments: LevelCheckArguments): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:145]
  └─> BoundaryCheckService.runNestjsLevel(args: LevelCheckArguments): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:158]
     ↳ Judges every `framework:nestjs` project's module graph.
    └─> BoundaryCheckService.runProjectLevel(…): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:219]
       ↳ Judges each build-set project at one level, isolating failures per project so one raise does not stop the rest.
      └─> BoundariesService.evaluate(args: EvaluateBoundariesArguments): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:214]
         ↳ Every violation one graph's rules report, in declaration order, so the report reads like the configuration.
        └─> BoundariesService.flatMap(…)(this: undefined, rule: CodependixBoundaryRule): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:215]
          └─> BoundariesService.evaluateAcyclicRule(…): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:153]
             ↳ Reports each cycle the selected nodes still form, charged to every project on it.
            └─> BoundarySelectorService.selectIds(…): Set<string> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:85]
               ↳ The ids of every node a selector claims.
              └─> BoundarySelectorService.filter(…)(node: BoundaryNode): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:95]
                └─> BoundarySelectorService.matches(node: BoundaryNode, selector: CodependixBoundarySelector): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:69]
                   ↳ Whether a selector claims a node.
                  └─> BoundarySelectorService.matchesTags(…): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:46]
                     ↳ Whether a node tag matches a list of globs. One matching tag suffices, as in an Nx tag list.
                    └─> BoundarySelectorService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:58]
                      └─> BoundarySelectorService.some(…)(tag: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:59]
```

**2. `BoundaryCheckService.python`** — depth ≥ 12 · orphan-root

```text
🚀 BoundaryCheckService.python(levelArguments: LevelCheckArguments): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:148]
  └─> BoundaryCheckService.runPythonImportsLevel(args: LevelCheckArguments): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:250]
     ↳ Judges every `language:python` project's file-level import graph.
    └─> BoundaryCheckService.runProjectLevel(…): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:219]
       ↳ Judges each build-set project at one level, isolating failures per project so one raise does not stop the rest.
      └─> BoundariesService.evaluate(args: EvaluateBoundariesArguments): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:214]
         ↳ Every violation one graph's rules report, in declaration order, so the report reads like the configuration.
        └─> BoundariesService.flatMap(…)(this: undefined, rule: CodependixBoundaryRule): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:215]
          └─> BoundariesService.evaluateAcyclicRule(…): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:153]
             ↳ Reports each cycle the selected nodes still form, charged to every project on it.
            └─> BoundarySelectorService.selectIds(…): Set<string> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:85]
               ↳ The ids of every node a selector claims.
              └─> BoundarySelectorService.filter(…)(node: BoundaryNode): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:95]
                └─> BoundarySelectorService.matches(node: BoundaryNode, selector: CodependixBoundarySelector): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:69]
                   ↳ Whether a selector claims a node.
                  └─> BoundarySelectorService.matchesTags(…): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:46]
                     ↳ Whether a node tag matches a list of globs. One matching tag suffices, as in an Nx tag list.
                    └─> BoundarySelectorService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:58]
                      └─> BoundarySelectorService.some(…)(tag: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:59]
```

**3. `BoundaryCheckService.typescript`** — depth ≥ 12 · orphan-root

```text
🚀 BoundaryCheckService.typescript(levelArguments: LevelCheckArguments): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:150]
  └─> BoundaryCheckService.runTypescriptImportsLevel(args: LevelCheckArguments): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:264]
     ↳ Judges every TypeScript project's file-level import graph.
    └─> BoundaryCheckService.runProjectLevel(…): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:219]
       ↳ Judges each build-set project at one level, isolating failures per project so one raise does not stop the rest.
      └─> BoundariesService.evaluate(args: EvaluateBoundariesArguments): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:214]
         ↳ Every violation one graph's rules report, in declaration order, so the report reads like the configuration.
        └─> BoundariesService.flatMap(…)(this: undefined, rule: CodependixBoundaryRule): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:215]
          └─> BoundariesService.evaluateAcyclicRule(…): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:153]
             ↳ Reports each cycle the selected nodes still form, charged to every project on it.
            └─> BoundarySelectorService.selectIds(…): Set<string> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:85]
               ↳ The ids of every node a selector claims.
              └─> BoundarySelectorService.filter(…)(node: BoundaryNode): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:95]
                └─> BoundarySelectorService.matches(node: BoundaryNode, selector: CodependixBoundarySelector): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:69]
                   ↳ Whether a selector claims a node.
                  └─> BoundarySelectorService.matchesTags(…): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:46]
                     ↳ Whether a node tag matches a list of globs. One matching tag suffices, as in an Nx tag list.
                    └─> BoundarySelectorService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:58]
                      └─> BoundarySelectorService.some(…)(tag: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:59]
```

<details>
<summary>6 more call stacks</summary>

**4. `BoundaryCheckService.nxProjects`** — depth 11 · orphan-root

```text
🚀 BoundaryCheckService.nxProjects(levelArguments: LevelCheckArguments): BoundaryLevelOutcome [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:147]
  └─> BoundaryCheckService.runNxLevel(args: LevelCheckArguments): BoundaryLevelOutcome [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:181]
     ↳ Judges the whole-workspace Nx graph over the build set. A graph that cannot be built is charged to every judged project.
    └─> BoundariesService.evaluate(args: EvaluateBoundariesArguments): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:214]
       ↳ Every violation one graph's rules report, in declaration order, so the report reads like the configuration.
      └─> BoundariesService.flatMap(…)(this: undefined, rule: CodependixBoundaryRule): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:215]
        └─> BoundariesService.evaluateAcyclicRule(…): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:153]
           ↳ Reports each cycle the selected nodes still form, charged to every project on it.
          └─> BoundarySelectorService.selectIds(…): Set<string> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:85]
             ↳ The ids of every node a selector claims.
            └─> BoundarySelectorService.filter(…)(node: BoundaryNode): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:95]
              └─> BoundarySelectorService.matches(node: BoundaryNode, selector: CodependixBoundarySelector): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:69]
                 ↳ Whether a selector claims a node.
                └─> BoundarySelectorService.matchesTags(…): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:46]
                   ↳ Whether a node tag matches a list of globs. One matching tag suffices, as in an Nx tag list.
                  └─> BoundarySelectorService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:58]
                    └─> BoundarySelectorService.some(…)(tag: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:59]
```

**5. `GraphRunService.build`** — depth ≥ 11 · orphan-root

```text
🚀 GraphRunService.build(): WorkspaceGraphRunOutcome [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:167]
  └─> WorkspaceGraphsService.exportFileImportsWorkspaceGraph(context: GraphRunContext): WorkspaceGraphRunOutcome [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:153]
     ↳ Builds, renders, and delivers the whole-workspace file-level import graph. Not built at all when the target is `"none"`.
    └─> WorkspaceGraphsService.map(…)(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:172]
      └─> PythonService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/python/python.service.ts:34]
         ↳ Builds a Python project's internal file-level import Graph.
        └─> PythonImportGraphService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:156]
           ↳ Builds a Python project's internal file-level import Graph.
          └─> PythonImportGraphService.flatMap(…)(this: undefined, sourceFileName: string): PythonImportGraphEdge[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:161]
            └─> PythonImportGraphService.collectEdgesForFile(…): PythonImportGraphEdge[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:55]
               ↳ Collects every internal import edge one source file declares.
              └─> PythonImportParserService.parseImportSpecifiers(source: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:150]
                 ↳ Parses every module-level import statement in a Python source file.
                └─> PythonImportParserService.parseStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:118]
                   ↳ Parses one joined statement into the module(s) it names.
                  └─> PythonImportParserService.parseImportStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:97]
                     ↳ Parses a joined `import <specifiers>` statement.
                    └─> PythonImportParserService.map(…)(modulePath: string): { level: number; modulePath: string; } [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:114]
```

**6. `GraphRunService.build`** — depth ≥ 11 · orphan-root

```text
🚀 GraphRunService.build(): WorkspaceGraphRunOutcome [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:223]
  └─> WorkspaceGraphsService.exportNxWorkspaceGraph(context: GraphRunContext): WorkspaceGraphRunOutcome [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:238]
     ↳ Renders and delivers the Nx Workspace Graph's configured destinations, from the already-read Nx project graph.
    └─> WorkspaceGraphsService.deliverWorkspaceGraph(…): ProjectRunResult [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:120]
       ↳ Delivers one already-built whole-workspace graph's configured destinations, at the workspace root.
      └─> DeliveryService.deliverGraphOutput(args: DeliverGraphOutputArguments): ProjectRunResult [projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:403]
         ↳ Delivers whichever destinations a resolved graph output names.
        └─> DeliveryService.deliverMarkdown(…): void [projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:168]
           ↳ Delivers a Markdown destination, recording it as stale if needed.
          └─> DeliveryService.writeAnchoredMarkdown(…): void [projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:341]
             ↳ Splices content into a named anchor block on write.
            └─> DeliveryService.spliceAnchorThroughDescriptor(…): void [projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:309]
               ↳ Reads an open file, then rewrites its anchor block, or adds the section when the anchor is absent.
              └─> DeliveryService.writeAutoCreatedAnchorSection(…): boolean [projects/ic-suite/codependix/codependix-output/src/modules/delivery/delivery.service.ts:372]
                 ↳ Auto-creates a missing anchor's section and writes it. Throws when no `markdownSection` was supplied.
                └─> AnchorsService.insertAnchorSection(args: AnchorSectionInsertArguments): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:115]
                   ↳ Auto-creates a missing anchor's section, appending the heading only when none exists.
                  └─> AnchorsService.wrapInAnchors(anchorName: string, content: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.service.ts:162]
                     ↳ Wraps content in a fresh pair of markers, for placing a new anchor by hand.
                    └─> buildStartMarker(anchorName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/anchors/anchors.constants.ts:6]
                       ↳ Opening marker of a named anchor, unlike conformetry's markers.
```

**7. `BoundaryCheckService.buildGraph`** — depth 9 · orphan-root

```text
🚀 BoundaryCheckService.buildGraph(project: PythonProject): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:254]
  └─> PythonService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/python/python.service.ts:34]
     ↳ Builds a Python project's internal file-level import Graph.
    └─> PythonImportGraphService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:156]
       ↳ Builds a Python project's internal file-level import Graph.
      └─> PythonImportGraphService.flatMap(…)(this: undefined, sourceFileName: string): PythonImportGraphEdge[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:161]
        └─> PythonImportGraphService.collectEdgesForFile(…): PythonImportGraphEdge[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:55]
           ↳ Collects every internal import edge one source file declares.
          └─> PythonImportParserService.parseImportSpecifiers(source: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:150]
             ↳ Parses every module-level import statement in a Python source file.
            └─> PythonImportParserService.parseStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:118]
               ↳ Parses one joined statement into the module(s) it names.
              └─> PythonImportParserService.parseImportStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:97]
                 ↳ Parses a joined `import <specifiers>` statement.
                └─> PythonImportParserService.map(…)(modulePath: string): { level: number; modulePath: string; } [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:114]
```

**8. `BoundaryCheckService.buildGraph`** — depth ≥ 7 · orphan-root

```text
🚀 BoundaryCheckService.buildGraph(project: TypescriptProject): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:268]
  └─> TypescriptService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:37]
     ↳ Builds a project's internal file-level import Graph from its program.
    └─> TypescriptImportGraphService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:160]
       ↳ Builds a project's internal file-level import Graph from its program.
      └─> TypescriptImportGraphService.listOwnedSourceFileNames(projectProgram: TypescriptProjectProgram): string[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:107]
         ↳ Lists a program's own source files, excluding declaration files. Files pulled in only as dependencies are left out.
        └─> TypescriptImportGraphService.resolveOwnedFileNames(projectProgram: TypescriptProjectProgram): Set<string> [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:136]
           ↳ Resolves the real, absolute file names a program owns.
          └─> TypescriptImportGraphService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:142]
            └─> TypescriptProjectService.toRealPath(filePath: string): string [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:113]
               ↳ Resolves a path through symlinks, which is how pnpm workspaces link.
```

**9. `BoundaryCheckService.buildGraph`** — depth ≥ 5 · orphan-root

```text
🚀 BoundaryCheckService.buildGraph(project: NestjsProject): Promise<BoundaryGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:162]
  └─> ModuleGraphService.buildGraph(tree: NestjsExploredModule[], projectName: string): NestjsModuleGraph [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:143]
     ↳ Reduces an explored container to a Graph of its module imports.
    └─> ModuleGraphService.collectEdgesAndNodes(…): { connectedModuleNames: Set<string>; edges: NestjsModuleGraphEdge[]; nodes: NestjsModuleGraphNode[]; } [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:34]
       ↳ Walks the tree into the edges worth drawing and the nodes they touch.
      └─> ModuleGraphService.addNode(name: string, declaringFile: string): void [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:46]
        └─> ModuleGraphService.some(…)(node: NestjsModuleGraphNode): boolean [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:49]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `NeighborhoodService.buildNeighborhoods` | 8 | `NeighborhoodService.map(…)`, `NeighborhoodService.collectEdges`, `NeighborhoodService.sortNames`, `NeighborhoodService.map(…)`, `NeighborhoodService.filter(…)`, `NeighborhoodService.map(…)`, `NeighborhoodService.filter(…)`, `NeighborhoodService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:54` |
| `TypescriptImportGraphService.buildGraph` | 8 | `TypescriptImportGraphService.resolveOwnedFileNames`, `TypescriptImportGraphService.listOwnedSourceFileNames`, `TypescriptImportGraphService.dedupeEdges`, `TypescriptImportGraphService.flatMap(…)`, `TypescriptImportGraphService.flatMap(…)`, `TypescriptImportGraphService.toSorted(…)`, `TypescriptImportGraphService.map(…)`, `TypescriptImportGraphService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:160` |
| `ModuleGraphService.buildGraph` | 7 | `ModuleGraphService.findAmbientModuleNames`, `ModuleGraphService.collectEdgesAndNodes`, `ModuleGraphService.toSorted(…)`, `ModuleGraphService.sortNames`, `ModuleGraphService.map(…)`, `ModuleGraphService.toSorted(…)`, `ModuleGraphService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:143` |

<details>
<summary>175 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PythonImportGraphService.buildGraph` | 7 | `PythonProjectService.listSourceFileNames`, `PythonImportGraphService.dedupeEdges`, `PythonImportGraphService.flatMap(…)`, `PythonImportGraphService.flatMap(…)`, `PythonImportGraphService.toSorted(…)`, `PythonImportGraphService.map(…)`, `PythonImportGraphService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:156` |
| `WorkspaceGraphsService.exportFileImportsWorkspaceGraph` | 7 | `ConfigurationService.resolveForWorkspace`, `WorkspaceGraphsService.buildTypescriptGraphs`, `WorkspaceGraphsService.map(…)`, `PythonService.discoverProjects`, `FileImportsWorkspaceGraphService.buildWorkspaceGraph`, `MermaidService.renderFileImportsWorkspaceGraph`, `WorkspaceGraphsService.deliverWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:153` |
| `RunContextService.build` | 7 | `RunContextService.loadConfiguration`, `NeighborhoodService.readProjectGraph`, `RunContextService.resolveProjectGraphPath`, `NeighborhoodService.readProjects`, `RunContextService.loadProjectConfigurations`, `RunContextService.resolveProjectSets`, `RunContextService.resolveEnabledGraphTypes` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:207` |
| `BoundaryCheckService.judgeBoundaries` | 6 | `BoundaryCheckService.graphTypeForLevel`, `BoundaryCheckService.rulesForLevel`, `BoundaryCheckService.runLevel`, `BoundaryCheckService.judge`, `BoundaryCheckService.flatMap(…)`, `BoundaryCheckService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:288` |
| `ProjectGraphsService.exportImportProject` | 6 | `TypescriptService.buildProgram`, `TypescriptService.buildGraph`, `DeliveryService.deliverGraphOutput`, `DeliveryService.renderJson`, `MermaidService.renderTypescriptImportGraph`, `ProjectGraphsService.buildMarkdownSection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:98` |
| `ProjectGraphsService.exportNestjsProject` | 6 | `NestjsProjectService.exploreProject`, `ModuleGraphService.buildGraph`, `DeliveryService.deliverGraphOutput`, `DeliveryService.renderJson`, `MermaidService.renderModuleGraph`, `ProjectGraphsService.buildMarkdownSection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:127` |
| `PathQueryService.queryFileImports` | 6 | `PathQueryService.map(…)`, `PythonService.discoverProjects`, `PathQueryService.map(…)`, `TypescriptService.discoverProjects`, `FileImportsWorkspaceGraphService.buildWorkspaceGraph`, `PathQueryService.findShortestPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:96` |
| `RunService.mapMode` | 6 | `RunContextService.findUnmatchedSelection`, `ConfigurationService.touchesFiles`, `GraphRunService.exportGraphs`, `BoundaryCheckService.judgeBoundaries`, `RunService.buildBoundaryReport`, `CombinedOutputService.writeCombined` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:111` |
| `NestjsProjectService.exploreProject` | 5 | `NestjsProjectService.buildSyntheticRootModule`, `NestjsProjectService.loadRootModule`, `NestjsProjectService.discoverModuleDeclaringFiles`, `NestjsProjectService.exploreContainer`, `NestjsProjectService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:235` |
| `BoundariesService.evaluateAccessRule` | 5 | `BoundariesService.indexNodes`, `BoundariesService.judgesEdge`, `BoundariesService.resolveNode`, `BoundarySelectorService.matches`, `BoundariesService.buildAccessViolation` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:117` |
| `WorkspaceGraphService.buildWorkspaceGraph` | 5 | `WorkspaceGraphService.map(…)`, `NeighborhoodService.collectEdges`, `WorkspaceGraphService.toSorted(…)`, `NeighborhoodService.sortNames`, `WorkspaceGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/workspace-graph/workspace-graph.service.ts:30` |
| `BoundaryCheckService.runNxLevel` | 5 | `BoundaryGraphService.buildNxGraph`, `WorkspaceGraphService.buildWorkspaceGraph`, `BoundariesService.evaluate`, `BoundaryFailureService.collect`, `BoundaryCheckService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:181` |
| `ProjectGraphsService.exportNxProject` | 5 | `DeliveryService.deliverGraphOutput`, `DeliveryService.renderJson`, `ProjectGraphsService.buildNeighborhoodJsonExport`, `MermaidService.renderNeighborhood`, `ProjectGraphsService.buildMarkdownSection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:156` |
| `PythonImportsService.exportProject` | 5 | `PythonService.buildGraph`, `DeliveryService.deliverGraphOutput`, `DeliveryService.renderJson`, `MermaidService.renderPythonImportGraph`, `PythonImportsService.buildMarkdownSection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/python-imports/python-imports.service.ts:70` |
| `WorkspaceGraphsService.exportNestjsModulesWorkspaceGraph` | 5 | `ConfigurationService.resolveForWorkspace`, `WorkspaceGraphsService.buildNestjsModuleGraphs`, `NestjsModulesWorkspaceGraphService.buildWorkspaceGraph`, `MermaidService.renderNestjsModulesWorkspaceGraph`, `WorkspaceGraphsService.deliverWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:198` |
| `GraphRunService.exportGraphs` | 5 | `GraphRunService.exportNxGraphs`, `GraphRunService.exportNestjsGraphs`, `GraphRunService.exportImportGraphs`, `GraphRunService.exportPythonImportGraphs`, `GraphRunService.collectCombinedGraphs` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:122` |
| `RunService.findPath` | 5 | `PathReportService.resolveFormat`, `RunService.guardRefusal(…)`, `RunService.guardRefusal`, `PathQueryService.query`, `PathReportService.render` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:184` |
| `NeighborhoodService.resolveDependencyClosure` | 4 | `NeighborhoodService.filter(…)`, `NeighborhoodService.filter(…)`, `NeighborhoodService.map(…)`, `NeighborhoodService.sortNames` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:163` |
| `BoundariesService.evaluateAcyclicRule` | 4 | `BoundariesService.indexNodes`, `BoundarySelectorService.selectIds`, `BoundaryCyclesService.findCycles`, `BoundariesService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:153` |
| `BoundaryFailureService.resolveOwnerProject` | 4 | `NeighborhoodService.resolveDependencyClosure`, `BoundaryFailureService.filter(…)`, `BoundaryFailureService.readFramePath`, `BoundaryFailureService.findProjectHolding` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:101` |
| `FileImportsWorkspaceGraphService.buildWorkspaceGraph` | 4 | `FileImportsWorkspaceGraphService.sortNames`, `FileImportsWorkspaceGraphService.flatMap(…)`, `FileImportsWorkspaceGraphService.toSorted(…)`, `FileImportsWorkspaceGraphService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:56` |
| `ProjectGraphsService.exportFileImportsProjects` | 4 | `TypescriptService.discoverProjects`, `ProjectGraphsService.resolveProjectOutput`, `ProjectGraphsService.exportImportProject`, `ProjectGraphsService.collectProjectFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:210` |
| `ProjectGraphsService.exportNestjsModulesProjects` | 4 | `NestjsProjectService.discoverProjects`, `ProjectGraphsService.resolveProjectOutput`, `ProjectGraphsService.exportNestjsProject`, `ProjectGraphsService.collectProjectFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:246` |
| `PythonImportsService.exportGraphs` | 4 | `PythonService.discoverProjects`, `PythonImportsService.resolveProjectOutput`, `PythonImportsService.exportProject`, `PythonImportsService.collectProjectFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/python-imports/python-imports.service.ts:125` |
| `NestjsModulesWorkspaceGraphService.buildWorkspaceGraph` | 4 | `NestjsModulesWorkspaceGraphService.sortNames`, `NestjsModulesWorkspaceGraphService.flatMap(…)`, `NestjsModulesWorkspaceGraphService.toSorted(…)`, `NestjsModulesWorkspaceGraphService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:55` |
| `WorkspaceGraphsService.exportNxWorkspaceGraph` | 4 | `ConfigurationService.resolveForWorkspace`, `WorkspaceGraphService.buildWorkspaceGraph`, `MermaidService.renderWorkspaceGraph`, `WorkspaceGraphsService.deliverWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:238` |
| `NeighborhoodService.readProjects` | 3 | `NeighborhoodService.toSorted(…)`, `NeighborhoodService.map(…)`, `NeighborhoodService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:148` |
| `NestjsProjectService.buildSyntheticRootModule` | 3 | `NestjsProjectService.findModuleFiles`, `NestjsProjectService.loadModuleClasses`, `SyntheticRootModule.forModules` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:51` |
| `NestjsProjectService.exploreContainer` | 3 | `NestjsProjectService.some(…)`, `NestjsProjectService.filter(…)`, `NestjsProjectService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:108` |
| `NestjsProjectService.loadModuleClasses` | 3 | `NestjsProjectService.importModuleFile`, `NestjsProjectService.map(…)`, `NestjsProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:169` |
| `PythonImportParserService.parseImportStatement` | 3 | `PythonImportParserService.map(…)`, `PythonImportParserService.filter(…)`, `PythonImportParserService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:97` |
| `PythonImportParserService.parseImportSpecifiers` | 3 | `PythonImportParserService.isTopLevelImportStart`, `PythonImportParserService.collectStatement`, `PythonImportParserService.parseStatement` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:150` |
| `PythonImportGraphService.collectEdgesForFile` | 3 | `PythonImportParserService.parseImportSpecifiers`, `PythonImportGraphService.resolveSpecifierPath`, `PythonImportGraphService.toRelativePath` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:55` |
| `BoundarySelectorService.selectIds` | 3 | `BoundarySelectorService.map(…)`, `BoundarySelectorService.map(…)`, `BoundarySelectorService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:85` |
| `BoundariesService.map(…)` | 3 | `BoundariesService.buildMessage`, `describeCycle`, `BoundariesService.chargeProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:165` |
| `TypescriptProjectService.parseConfiguration` | 3 | `TypescriptProjectService.readJsonConfigFile(…)`, `TypescriptProjectConfigurationError.constructor`, `TypescriptProjectService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:36` |
| `TypescriptImportGraphService.listOwnedSourceFileNames` | 3 | `TypescriptImportGraphService.toSorted(…)`, `TypescriptImportGraphService.filter(…)`, `TypescriptImportGraphService.resolveOwnedFileNames` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:107` |
| `BoundaryCheckService.judge` | 3 | `BoundaryCheckService.map(…)`, `BoundaryCheckService.map(…)`, `BoundaryCheckService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:85` |
| `BoundaryCheckService.buildGraph` | 3 | `BoundaryGraphService.buildNestjsGraph`, `ModuleGraphService.buildGraph`, `NestjsProjectService.exploreProject` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:162` |
| `BoundaryCheckService.buildGraph` | 3 | `BoundaryGraphService.buildTypescriptImportGraph`, `TypescriptService.buildGraph`, `TypescriptService.buildProgram` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:268` |
| `ProjectGraphsService.exportNxProjectsGraphs` | 3 | `ProjectGraphsService.resolveProjectOutput`, `ProjectGraphsService.exportNxProject`, `ProjectGraphsService.collectProjectFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:284` |
| `WorkspaceGraphsService.buildNestjsModuleGraphs` | 3 | `NestjsProjectService.discoverProjects`, `NestjsProjectService.exploreProject`, `ModuleGraphService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:78` |
| `WorkspaceGraphsService.deliverWorkspaceGraph` | 3 | `DeliveryService.deliverGraphOutput`, `DeliveryService.renderJson`, `WorkspaceGraphsService.buildMarkdownSection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:120` |
| `GraphRunService.exportNestjsGraphs` | 3 | `ProjectGraphsService.exportNestjsModulesProjects`, `WorkspaceGraphsService.exportNestjsModulesWorkspaceGraph`, `GraphRunService.collectProjectFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:179` |
| `GraphRunService.exportNxGraphs` | 3 | `NeighborhoodService.buildNeighborhoods`, `ProjectGraphsService.exportNxProjectsGraphs`, `GraphRunService.collectWorkspaceOutcome` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:212` |
| `PathQueryService.buildNestjsModuleGraphs` | 3 | `NestjsProjectService.discoverProjects`, `NestjsProjectService.exploreProject`, `ModuleGraphService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:63` |
| `PathQueryService.queryNestjsModules` | 3 | `PathQueryService.buildNestjsModuleGraphs`, `NestjsModulesWorkspaceGraphService.buildWorkspaceGraph`, `PathQueryService.findShortestPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:124` |
| `PathQueryService.findShortestPath` | 3 | `PathQueryService.isKnownNode`, `PathQueryService.searchBfs`, `PathQueryService.buildAdjacency` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:189` |
| `PathQueryService.query` | 3 | `PathQueryService.queryNxProjects`, `PathQueryService.queryFileImports`, `PathQueryService.queryNestjsModules` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:216` |
| `RunContextService.resolveBuildProjects` | 3 | `NeighborhoodService.resolveDependencyClosure`, `RunContextService.map(…)`, `RunContextService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:112` |
| `RunContextService.resolveProjectSets` | 3 | `RunContextService.selectProjects`, `emptySelectionError`, `RunContextService.resolveBuildProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:162` |
| `RunService.mapWorkspace` | 3 | `RunService.guardRefusal(…)`, `RunService.guardRefusal`, `RunService.mapMode` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:227` |
| `RunService.guardRefusal(…)` | 3 | `ConfigurationService.selectMode`, `CombinedOutputService.resolveFormat`, `RunService.resolveContext` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:242` |
| `ModuleGraphService.collectEdgesAndNodes` | 2 | `ModuleGraphService.addNode`, `ModuleGraphService.find(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:34` |
| `NeighborhoodService.readProjectGraph` | 2 | `NeighborhoodService.isProjectGraph`, `InvalidProjectGraphError.constructor` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:133` |
| `NestjsProjectService.discoverModuleDeclaringFiles` | 2 | `NestjsProjectService.findModuleFiles`, `NestjsProjectService.loadModuleClasses` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:74` |
| `NestjsProjectService.discoverProjects` | 2 | `NestjsProjectService.map(…)`, `NestjsProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:219` |
| `PythonImportParserService.collectStatement` | 2 | `PythonImportParserService.stripComment`, `PythonImportParserService.countCharacter` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:34` |
| `PythonImportParserService.isTopLevelImportStart` | 2 | `PythonImportParserService.measureIndent`, `PythonImportParserService.stripComment` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:71` |
| `PythonImportParserService.parseStatement` | 2 | `PythonImportParserService.parseFromStatement`, `PythonImportParserService.parseImportStatement` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:118` |
| `PythonProjectService.discoverProjects` | 2 | `PythonProjectService.map(…)`, `PythonProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:59` |
| `PythonProjectService.listSourceFileNames` | 2 | `PythonProjectService.toSorted(…)`, `PythonProjectService.listSourceFilesInDirectory` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:75` |
| `BoundaryCyclesService.findCycles` | 2 | `BoundaryCyclesService.buildAdjacency`, `BoundaryCyclesService.walk` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:109` |
| `BoundarySelectorService.matches` | 2 | `BoundarySelectorService.matchesGlobs`, `BoundarySelectorService.matchesTags` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:69` |
| `BoundariesService.buildAccessViolation` | 2 | `BoundariesService.buildMessage`, `BoundariesService.chargeProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:49` |
| `BoundariesService.chargeProjects` | 2 | `BoundariesService.map(…)`, `BoundariesService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:96` |
| `BoundariesService.flatMap(…)` | 2 | `BoundariesService.evaluateAcyclicRule`, `BoundariesService.evaluateAccessRule` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:215` |
| `TypescriptProjectService.discoverProjects` | 2 | `TypescriptProjectService.map(…)`, `TypescriptProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:95` |
| `TypescriptImportGraphService.collectEdgesForFile` | 2 | `TypescriptImportGraphService.resolveImportTarget`, `TypescriptImportGraphService.toRelativePath` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:38` |
| `BoundaryFailureService.findProjectHolding` | 2 | `BoundaryFailureService.filter(…)`, `BoundaryFailureService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:37` |
| `BoundaryGraphService.buildNxGraph` | 2 | `BoundaryGraphService.map(…)`, `BoundaryGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:81` |
| `BoundaryCheckService.runNestjsLevel` | 2 | `BoundaryCheckService.runProjectLevel`, `NestjsProjectService.discoverProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:158` |
| `BoundaryCheckService.runProjectLevel` | 2 | `BoundariesService.evaluate`, `BoundaryFailureService.collect` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:219` |
| `BoundaryCheckService.runPythonImportsLevel` | 2 | `BoundaryCheckService.runProjectLevel`, `PythonService.discoverProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:250` |
| `BoundaryCheckService.buildGraph` | 2 | `BoundaryGraphService.buildPythonImportGraph`, `PythonService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:254` |
| `BoundaryCheckService.runTypescriptImportsLevel` | 2 | `BoundaryCheckService.runProjectLevel`, `TypescriptService.discoverProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:264` |
| `ProjectGraphsService.resolveProjectOutput` | 2 | `ConfigurationService.resolveForProject`, `ProjectGraphsService.find(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:185` |
| `PythonImportsService.resolveProjectOutput` | 2 | `ConfigurationService.resolveForProject`, `PythonImportsService.find(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/python-imports/python-imports.service.ts:98` |
| `WorkspaceGraphsService.buildTypescriptGraphs` | 2 | `WorkspaceGraphsService.map(…)`, `TypescriptService.discoverProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:103` |
| `WorkspaceGraphsService.map(…)` | 2 | `TypescriptService.buildGraph`, `TypescriptService.buildProgram` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:109` |
| `GraphRunService.exportImportGraphs` | 2 | `ProjectGraphsService.exportFileImportsProjects`, `GraphRunService.collectWorkspaceOutcome` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:163` |
| `PathQueryService.map(…)` | 2 | `TypescriptService.buildGraph`, `TypescriptService.buildProgram` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:105` |
| `PathQueryService.queryNxProjects` | 2 | `WorkspaceGraphService.buildWorkspaceGraph`, `PathQueryService.findShortestPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:143` |
| `RunContextService.findUnmatchedSelection` | 2 | `RunContextService.filter(…)`, `RunContextService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:254` |
| `RunService.resolveContext` | 2 | `RunContextService.build`, `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:163` |
| `ModuleGraphService.addNode` | 1 | `ModuleGraphService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:46` |
| `ModuleGraphService.findAmbientModuleNames` | 1 | `ModuleGraphService.countInboundEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:119` |
| `ModuleGraphService.sortNames` | 1 | `ModuleGraphService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:136` |
| `ModuleGraphService.toSorted(…)` | 1 | `ModuleGraphService.compareNodes` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:152` |
| `ModuleGraphService.toSorted(…)` | 1 | `ModuleGraphService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:161` |
| `NeighborhoodService.toSorted(…)` | 1 | `NeighborhoodService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:75` |
| `NeighborhoodService.sortNames` | 1 | `NeighborhoodService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:194` |
| `NestjsProjectService.findModuleFiles` | 1 | `NestjsProjectService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:138` |
| `NestjsProjectService.loadRootModule` | 1 | `NestjsProjectService.importModuleFile` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:181` |
| `NestjsProjectService.filter(…)` | 1 | `NestjsProjectService.isNestjsProject` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:224` |
| `NestjsProjectService.map(…)` | 1 | `NestjsProjectService.describeProject` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:225` |
| `PythonProjectService.filter(…)` | 1 | `PythonProjectService.isPythonProject` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:63` |
| `PythonProjectService.map(…)` | 1 | `PythonProjectService.describeProject` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:64` |
| `PythonImportGraphService.dedupeEdges` | 1 | `PythonImportGraphService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:98` |
| `PythonImportGraphService.toSorted(…)` | 1 | `PythonImportGraphService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:105` |
| `PythonImportGraphService.resolveSpecifierPath` | 1 | `PythonImportGraphService.ascendDirectories` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:114` |
| `PythonImportGraphService.flatMap(…)` | 1 | `PythonImportGraphService.collectEdgesForFile` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:161` |
| `PythonImportGraphService.map(…)` | 1 | `PythonImportGraphService.toRelativePath` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:169` |
| `PythonService.buildGraph` | 1 | `PythonImportGraphService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/python/python.service.ts:34` |
| `PythonService.discoverProjects` | 1 | `PythonProjectService.discoverProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/python/python.service.ts:42` |
| `BoundaryCyclesService.recordCycle` | 1 | `BoundaryCyclesService.buildCycleKey` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:60` |
| `BoundaryCyclesService.walk` | 1 | `BoundaryCyclesService.recordCycle` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:78` |
| `BoundarySelectorService.matchesGlobs` | 1 | `BoundarySelectorService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:28` |
| `BoundarySelectorService.matchesTags` | 1 | `BoundarySelectorService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:46` |
| `BoundarySelectorService.some(…)` | 1 | `BoundarySelectorService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:58` |
| `BoundarySelectorService.filter(…)` | 1 | `BoundarySelectorService.matches` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:95` |
| `BoundariesService.map(…)` | 1 | `BoundariesService.resolveNode` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:103` |
| `BoundariesService.indexNodes` | 1 | `BoundariesService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:181` |
| `BoundariesService.evaluate` | 1 | `BoundariesService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:214` |
| `TypescriptProjectService.buildProgram` | 1 | `TypescriptProjectService.parseConfiguration` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:66` |
| `TypescriptProjectService.map(…)` | 1 | `TypescriptProjectService.describeProject` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:103` |
| `TypescriptImportGraphService.dedupeEdges` | 1 | `TypescriptImportGraphService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:89` |
| `TypescriptImportGraphService.toSorted(…)` | 1 | `TypescriptImportGraphService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:98` |
| `TypescriptImportGraphService.resolveImportTarget` | 1 | `TypescriptProjectService.toRealPath` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:116` |
| `TypescriptImportGraphService.resolveOwnedFileNames` | 1 | `TypescriptImportGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:136` |
| `TypescriptImportGraphService.map(…)` | 1 | `TypescriptProjectService.toRealPath` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:142` |
| `TypescriptImportGraphService.flatMap(…)` | 1 | `TypescriptImportGraphService.collectEdgesForFile` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:164` |
| `TypescriptImportGraphService.map(…)` | 1 | `TypescriptImportGraphService.toRelativePath` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:176` |
| `TypescriptService.buildGraph` | 1 | `TypescriptImportGraphService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:37` |
| `TypescriptService.buildProgram` | 1 | `TypescriptProjectService.buildProgram` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:42` |
| `TypescriptService.discoverProjects` | 1 | `TypescriptProjectService.discoverProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:50` |
| `WorkspaceGraphService.toSorted(…)` | 1 | `NeighborhoodService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/workspace-graph/workspace-graph.service.ts:38` |
| `BoundaryFailureService.readFramePath` | 1 | `BoundaryFailureService.readFrameLocation` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:81` |
| `BoundaryFailureService.collect` | 1 | `BoundaryFailureService.resolveOwnerProject` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:136` |
| `BoundaryGraphService.buildFileNodes` | 1 | `BoundaryGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:32` |
| `BoundaryGraphService.buildNestjsGraph` | 1 | `BoundaryGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:64` |
| `BoundaryGraphService.map(…)` | 1 | `BoundaryGraphService.resolveProjectRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:94` |
| `BoundaryGraphService.buildPythonImportGraph` | 1 | `BoundaryGraphService.buildFileNodes` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:108` |
| `BoundaryGraphService.buildTypescriptImportGraph` | 1 | `BoundaryGraphService.buildFileNodes` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:121` |
| `BoundaryCheckService.map(…)` | 1 | `BoundaryCheckService.resolveVerdict` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:94` |
| `BoundaryCheckService.map(…)` | 1 | `BoundaryCheckService.resolveVerdict` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:98` |
| `BoundaryCheckService.resolveVerdict` | 1 | `BoundaryCheckService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:106` |
| `BoundaryCheckService.nestjsModules` | 1 | `BoundaryCheckService.runNestjsLevel` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:145` |
| `BoundaryCheckService.nxProjects` | 1 | `BoundaryCheckService.runNxLevel` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:147` |
| `BoundaryCheckService.python` | 1 | `BoundaryCheckService.runPythonImportsLevel` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:148` |
| `BoundaryCheckService.typescript` | 1 | `BoundaryCheckService.runTypescriptImportsLevel` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:150` |
| `FileImportsWorkspaceGraphService.sortNames` | 1 | `FileImportsWorkspaceGraphService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:46` |
| `FileImportsWorkspaceGraphService.flatMap(…)` | 1 | `FileImportsWorkspaceGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:62` |
| `FileImportsWorkspaceGraphService.map(…)` | 1 | `FileImportsWorkspaceGraphService.qualifyFileName` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:63` |
| `FileImportsWorkspaceGraphService.flatMap(…)` | 1 | `FileImportsWorkspaceGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:69` |
| `FileImportsWorkspaceGraphService.map(…)` | 1 | `FileImportsWorkspaceGraphService.qualifyFileName` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:70` |
| `FileImportsWorkspaceGraphService.toSorted(…)` | 1 | `FileImportsWorkspaceGraphService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:75` |
| `NestjsModulesWorkspaceGraphService.sortNames` | 1 | `NestjsModulesWorkspaceGraphService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:45` |
| `NestjsModulesWorkspaceGraphService.flatMap(…)` | 1 | `NestjsModulesWorkspaceGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:59` |
| `NestjsModulesWorkspaceGraphService.map(…)` | 1 | `NestjsModulesWorkspaceGraphService.qualifyModuleName` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:60` |
| `NestjsModulesWorkspaceGraphService.flatMap(…)` | 1 | `NestjsModulesWorkspaceGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:66` |
| `NestjsModulesWorkspaceGraphService.map(…)` | 1 | `NestjsModulesWorkspaceGraphService.qualifyModuleName` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:67` |
| `NestjsModulesWorkspaceGraphService.toSorted(…)` | 1 | `NestjsModulesWorkspaceGraphService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:72` |
| `WorkspaceGraphsService.map(…)` | 1 | `PythonService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:172` |
| `GraphRunService.collectWorkspaceOutcome` | 1 | `GraphRunService.collectProjectFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:96` |
| `GraphRunService.build` | 1 | `WorkspaceGraphsService.exportFileImportsWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:167` |
| `GraphRunService.build` | 1 | `WorkspaceGraphsService.exportNxWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:223` |
| `GraphRunService.exportPythonImportGraphs` | 1 | `PythonImportsService.exportGraphs` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:235` |
| `PathQueryService.isKnownNode` | 1 | `PathQueryService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:83` |
| `PathQueryService.map(…)` | 1 | `PythonService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:99` |
| `emptySelectionError` | 1 | `InputError.constructor` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.constants.ts:10` |
| `RunContextService.isSelectedBy` | 1 | `ConfigurationService.isProjectSelected` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:48` |
| `RunContextService.loadConfiguration` | 1 | `ConfigurationService.loadConfiguration` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:68` |
| `RunContextService.loadProjectConfigurations` | 1 | `RunContextService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:88` |
| `RunContextService.map(…)` | 1 | `ConfigurationService.loadProjectConfiguration` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:94` |
| `RunContextService.resolveEnabledGraphTypes` | 1 | `RunContextService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:136` |
| `RunContextService.selectProjects` | 1 | `RunContextService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:188` |
| `RunContextService.filter(…)` | 1 | `RunContextService.isSelectedBy` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:193` |
| `RunContextService.matches` | 1 | `RunContextService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:261` |
| `RunContextService.some(…)` | 1 | `RunContextService.isSelectedBy` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:265` |
| `RunContextService.filter(…)` | 1 | `RunContextService.matches` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:278` |
| `RunContextService.filter(…)` | 1 | `RunContextService.matches` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:281` |
| `RunService.buildBoundaryReport` | 1 | `RunService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:67` |
| `RunService.guardRefusal` | 1 | `RunService.readRejection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:88` |
| `RunService.guardRefusal(…)` | 1 | `RunService.resolveContext` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:212` |

</details>
<!-- callidescope:end -->
