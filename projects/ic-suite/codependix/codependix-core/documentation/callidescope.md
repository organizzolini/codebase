<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codependix/codependix-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 432 |
| Files | 87 |
| Calls traced | 541 |
| Call stacks | 64 |
| Deepest stack | 14 |
| Stacks through recursion | 0 |
| Unfollowable calls | 33 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 14 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `RunService.measureWorkspace`** — depth ≥ 14 · exported

```text
🚀 RunService.measureWorkspace(options: MeasureCommandOptions, workingDirectory: string): Promise<MeasureRun> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:228]
   ↳ Runs what the command line asked for. A refusal is the `rejection`; a fault is the `failure`.
  └─> RunService.runPasses(…): Promise<void> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:145]
     ↳ Runs a resolved mode's passes into `run`, then writes the combined output: every active graph's data, plus the boundary…
    └─> GraphRunService.exportGraphs(context: GraphRunContext): Promise<MeasureRunResult> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:103]
       ↳ Runs every configured graph export. Every pass is attempted, since the graph types are independent.
      └─> GraphRunService.exportNxGraphs(context: GraphRunContext): Promise<GraphTypePassOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:157]
         ↳ Exports the Nx graphs: each project's Neighborhood, then the Workspace Graph.
        └─> ProjectGraphsService.exportNxProjectsGraphs(context: GraphRunContext): Promise<GraphRunOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:179]
           ↳ Exports the Nx Neighborhood of every included project.
          └─> ProjectGraphsService.exportProjects(…): Promise<GraphRunOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:52]
             ↳ Exports the graph of every project whose configuration names a destination.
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

**2. `SideMeasurementService.measure`** — depth ≥ 14 · orphan-root

```text
🚀 SideMeasurementService.measure(args: readonly string[]): Promise<void> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/side-measurement.service.ts:55]
   ↳ Does what the first file asks, and writes the outcome into the second.
  └─> SideGraphsService.measure(args: MeasureSideArguments): Promise<CodependixMeasurement> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:289]
     ↳ Every dependency and cycle of the covered projects.
    └─> ModuleImportsService.measure(context: SideContext): Promise<MeasuredEdges> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:155]
       ↳ Every module import touching a covered project, listed once per container holding it.
      └─> ModuleImportsService.measureProject(…): Promise<MeasuredEdges> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:125]
         ↳ One container's edges, each end placed where its class is declared.
        └─> ModuleImportsService.listModules(…): Promise<Map<Type<unknown>, MeasuredNode>> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:90]
           ↳ Every module class a project or its dependencies declare, as a node.
          └─> MeasurementService.listNestjsProjects(…): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:182]
             ↳ The NestJS projects, each with its own module graph to read.
            └─> NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:190]
               ↳ Keeps the NestJS projects, in input order, and describes each one.
              └─> NestjsProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:198]
                └─> NestjsSourceService.isNestjsProject(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:158]
                   ↳ Whether a project is a NestJS one, by its tag or by what it contains.
                  └─> NestjsSourceService.holdsNestjs(project: ProjectFolder, workingDirectory: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:61]
                     ↳ Whether a project is one by its own manifest, or by an import of NestJS that a manifest above or its development…
                    └─> NestjsSourceService.readListing(folder: string): NestjsListing [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:117]
                       ↳ How a folder's manifest lists NestJS.
                      └─> NestjsSourceService.some(…)(names: Record<string, unknown>): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:125]
                        └─> isListed(names: object): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:52]
                           ↳ Whether a manifest's dependencies list NestJS.
                          └─> some(…)(name: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:53]
```

**3. `RunService.findPath`** — depth ≥ 13 · exported

```text
🚀 RunService.findPath(…): Promise<PathRun> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:185]
   ↳ Finds the shortest connecting path between two nodes across the active graph levels.
  └─> PathQueryService.query(args: PathQueryArguments): Promise<CombinedPathResults> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:120]
     ↳ Queries every enabled graph type for a connecting path between two nodes.
    └─> PathQueryService.queryNestjsModules(args: PathQueryArguments): Promise<null | string[]> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:38]
       ↳ Queries the NestJS modules workspace graph for a path between two modules.
      └─> MeasurementService.measureNestjsModules(…): Promise<NestjsModulesWorkspaceGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:291]
         ↳ The module imports of every NestJS project, as one graph.
        └─> MeasurementService.listNestjsProjects(…): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:182]
           ↳ The NestJS projects, each with its own module graph to read.
          └─> NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:190]
             ↳ Keeps the NestJS projects, in input order, and describes each one.
            └─> NestjsProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:198]
              └─> NestjsSourceService.isNestjsProject(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:158]
                 ↳ Whether a project is a NestJS one, by its tag or by what it contains.
                └─> NestjsSourceService.holdsNestjs(project: ProjectFolder, workingDirectory: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:61]
                   ↳ Whether a project is one by its own manifest, or by an import of NestJS that a manifest above or its development…
                  └─> NestjsSourceService.readListing(folder: string): NestjsListing [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:117]
                     ↳ How a folder's manifest lists NestJS.
                    └─> NestjsSourceService.some(…)(names: Record<string, unknown>): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:125]
                      └─> isListed(names: object): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:52]
                         ↳ Whether a manifest's dependencies list NestJS.
                        └─> some(…)(name: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:53]
```

<details>
<summary>61 more call stacks</summary>

**4. `MeasurementService.read`** — depth ≥ 13 · orphan-root

```text
🚀 MeasurementService.read(): Promise<BuiltModuleGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:194]
  └─> MeasurementService.readOnce(…)(): Promise<BuiltModuleGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:195]
    └─> MeasurementService.buildModuleGraph(…): Promise<BuiltModuleGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:85]
       ↳ Explores a container, forgetting one that fails so that the next reader tries again.
      └─> NestjsProjectService.exploreProject(project: NestjsProject): Promise<NestjsExploredModule[]> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:213]
         ↳ Explores a project's container in preview mode and returns its tree.
        └─> NestjsProjectService.loadProject(…)(importFile: ImportFile): Promise<NestjsExploredModule[]> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:218]
          └─> NestjsProjectService.bootProject(…): Promise<NestjsExploredModule[]> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:60]
             ↳ Builds a project's container, from its root module or else from every module it defines.
            └─> ModuleClassesService.listModuleClasses(…): Promise<Map<Type<unknown>, string>> [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-classes/module-classes.service.ts:40]
               ↳ Each module class a project exports, with its declaring file's path from the project's folder.
              └─> NestjsSourceService.listModuleFiles(project: ModuleSource): ModuleFile[] [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:174]
                 ↳ The files declaring a project's modules, sorted, its root module's included.
                └─> TypescriptService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:84]
                   ↳ The compiler options of a project's configurations, which say where its imports lead.
                  └─> TypescriptCompilerService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:133]
                     ↳ The options of every configuration of a project; none of its own for one without any.
                    └─> TypescriptProjectService.readConfigurations(project: TypescriptProject): TypescriptConfiguration[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:166]
                       ↳ A project's configuration, or those it references where it names no file, as Nx writes it.
                      └─> TypescriptProjectService.parseConfiguration(tsconfigPath: string): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:78]
                         ↳ Reads one configuration, following the `extends` chain. The file name is passed so diagnostics point at the right file.
                        └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:79]
```

**5. `BoundaryCheckService.judgeBoundaries`** — depth ≥ 12 · exported

```text
🚀 BoundaryCheckService.judgeBoundaries(context: BoundaryCheckContext): Promise<BoundaryCheckOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:298]
   ↳ Judges every level with rules and an enabled graph type.
  └─> BoundaryCheckService.runLevel(args: LevelCheckArguments): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:163]
     ↳ Builds one level's findings with whichever builder it needs.
    └─> BoundaryCheckService.runFileImportsLevel(…): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:146]
       ↳ Judges every project's file-level import graph in one language.
      └─> BoundaryCheckService.runProjectLevel(…): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:240]
         ↳ Judges each build-set project at one level, isolating each failure.
        └─> BoundariesService.evaluate(args: EvaluateBoundariesArguments): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:214]
           ↳ Every violation one graph's rules report, in declaration order, so the report reads like the configuration.
          └─> BoundariesService.flatMap(…)(this: undefined, rule: CodependixBoundaryRule): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:215]
            └─> BoundariesService.evaluateAcyclicRule(…): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:153]
               ↳ Reports each cycle the selected nodes still form, charged to every project on it.
              └─> BoundarySelectorService.selectIds(…): Set<string> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:72]
                 ↳ The ids of every node a selector claims.
                └─> BoundarySelectorService.filter(…)(node: BoundaryNode): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:82]
                  └─> BoundarySelectorService.matches(node: BoundaryNode, selector: CodependixBoundarySelector): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:56]
                     ↳ Whether a selector claims a node.
                    └─> BoundarySelectorService.matchesGlobs(…): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:28]
                       ↳ Whether any of a node's values matches a list of globs, as one tag of many suffices.
                      └─> BoundarySelectorService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:39]
```

**6. `PathQueryService.query`** — depth ≥ 12 · exported

```text
🚀 PathQueryService.query(args: PathQueryArguments): Promise<CombinedPathResults> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:120]
   ↳ Queries every enabled graph type for a connecting path between two nodes.
  └─> PathQueryService.queryNestjsModules(args: PathQueryArguments): Promise<null | string[]> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:38]
     ↳ Queries the NestJS modules workspace graph for a path between two modules.
    └─> MeasurementService.measureNestjsModules(…): Promise<NestjsModulesWorkspaceGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:291]
       ↳ The module imports of every NestJS project, as one graph.
      └─> MeasurementService.listNestjsProjects(…): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:182]
         ↳ The NestJS projects, each with its own module graph to read.
        └─> NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:190]
           ↳ Keeps the NestJS projects, in input order, and describes each one.
          └─> NestjsProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:198]
            └─> NestjsSourceService.isNestjsProject(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:158]
               ↳ Whether a project is a NestJS one, by its tag or by what it contains.
              └─> NestjsSourceService.holdsNestjs(project: ProjectFolder, workingDirectory: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:61]
                 ↳ Whether a project is one by its own manifest, or by an import of NestJS that a manifest above or its development…
                └─> NestjsSourceService.readListing(folder: string): NestjsListing [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:117]
                   ↳ How a folder's manifest lists NestJS.
                  └─> NestjsSourceService.some(…)(names: Record<string, unknown>): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:125]
                    └─> isListed(names: object): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:52]
                       ↳ Whether a manifest's dependencies list NestJS.
                      └─> some(…)(name: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:53]
```

**7. `WorkspaceGraphsService.measure`** — depth ≥ 11 · orphan-root

```text
🚀 WorkspaceGraphsService.measure(): Promise<NestjsModulesWorkspaceGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:122]
  └─> MeasurementService.measureNestjsModules(…): Promise<NestjsModulesWorkspaceGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:291]
     ↳ The module imports of every NestJS project, as one graph.
    └─> MeasurementService.listNestjsProjects(…): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:182]
       ↳ The NestJS projects, each with its own module graph to read.
      └─> NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:190]
         ↳ Keeps the NestJS projects, in input order, and describes each one.
        └─> NestjsProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:198]
          └─> NestjsSourceService.isNestjsProject(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:158]
             ↳ Whether a project is a NestJS one, by its tag or by what it contains.
            └─> NestjsSourceService.holdsNestjs(project: ProjectFolder, workingDirectory: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:61]
               ↳ Whether a project is one by its own manifest, or by an import of NestJS that a manifest above or its development…
              └─> NestjsSourceService.readListing(folder: string): NestjsListing [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:117]
                 ↳ How a folder's manifest lists NestJS.
                └─> NestjsSourceService.some(…)(names: Record<string, unknown>): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:125]
                  └─> isListed(names: object): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:52]
                     ↳ Whether a manifest's dependencies list NestJS.
                    └─> some(…)(name: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:53]
```

**8. `NestjsProjectService.exploreProject`** — depth ≥ 10 · exported

```text
🚀 NestjsProjectService.exploreProject(project: NestjsProject): Promise<NestjsExploredModule[]> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:213]
   ↳ Explores a project's container in preview mode and returns its tree.
  └─> NestjsProjectService.loadProject(…)(importFile: ImportFile): Promise<NestjsExploredModule[]> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:218]
    └─> NestjsProjectService.bootProject(…): Promise<NestjsExploredModule[]> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:60]
       ↳ Builds a project's container, from its root module or else from every module it defines.
      └─> ModuleClassesService.listModuleClasses(…): Promise<Map<Type<unknown>, string>> [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-classes/module-classes.service.ts:40]
         ↳ Each module class a project exports, with its declaring file's path from the project's folder.
        └─> NestjsSourceService.listModuleFiles(project: ModuleSource): ModuleFile[] [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:174]
           ↳ The files declaring a project's modules, sorted, its root module's included.
          └─> TypescriptService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:84]
             ↳ The compiler options of a project's configurations, which say where its imports lead.
            └─> TypescriptCompilerService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:133]
               ↳ The options of every configuration of a project; none of its own for one without any.
              └─> TypescriptProjectService.readConfigurations(project: TypescriptProject): TypescriptConfiguration[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:166]
                 ↳ A project's configuration, or those it references where it names no file, as Nx writes it.
                └─> TypescriptProjectService.parseConfiguration(tsconfigPath: string): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:78]
                   ↳ Reads one configuration, following the `extends` chain. The file name is passed so diagnostics point at the right file.
                  └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:79]
```

**9. `MeasurementService.measureNestjsModules`** — depth ≥ 10 · exported

```text
🚀 MeasurementService.measureNestjsModules(…): Promise<NestjsModulesWorkspaceGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:291]
   ↳ The module imports of every NestJS project, as one graph.
  └─> MeasurementService.listNestjsProjects(…): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:182]
     ↳ The NestJS projects, each with its own module graph to read.
    └─> NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:190]
       ↳ Keeps the NestJS projects, in input order, and describes each one.
      └─> NestjsProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:198]
        └─> NestjsSourceService.isNestjsProject(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:158]
           ↳ Whether a project is a NestJS one, by its tag or by what it contains.
          └─> NestjsSourceService.holdsNestjs(project: ProjectFolder, workingDirectory: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:61]
             ↳ Whether a project is one by its own manifest, or by an import of NestJS that a manifest above or its development…
            └─> NestjsSourceService.readListing(folder: string): NestjsListing [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:117]
               ↳ How a folder's manifest lists NestJS.
              └─> NestjsSourceService.some(…)(names: Record<string, unknown>): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:125]
                └─> isListed(names: object): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:52]
                   ↳ Whether a manifest's dependencies list NestJS.
                  └─> some(…)(name: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:53]
```

**10. `BranchComparisonService.compareReferences`** — depth ≥ 10 · exported

```text
🚀 BranchComparisonService.compareReferences(args: CompareReferencesArguments): Promise<CodependixComparison> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:178]
   ↳ The dependencies and cycles the head has that the base lacks, and the reverse.
  └─> BranchComparisonService.measureSides(…): Promise<Record<Side, CodependixMeasurement>> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:120]
     ↳ Each side measured over the folders, a moved one under its old path before.
    └─> BranchComparisonService.selectDirectories(…): Promise<Partial<Record<Side, string[]>>> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:143]
       ↳ The folders each side covers: those `--projects` and `--tags` name on either, where that side has them.
      └─> BranchComparisonService.askSides(…): Promise<ExchangeResults<SideOutcome>> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:60]
         ↳ Runs the side script for both sides at once, each on its own workspace root.
        └─> SidesService.exchange(…): Promise<ExchangeResults<Output>> [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:250]
           ↳ Runs a script for each side at once, exchanging JSON files with it.
          └─> SidesService.settle(results: SideResults, scrub: (text: string) => string): void [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:180]
             ↳ Passes both sides' logs on, then throws if either failed.
            └─> SidesFailedError.constructor(failures: SideFailure[]): SidesFailedError [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:95]
              └─> SidesFailedError.map(…)(failure: SideFailure): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:97]
                └─> SidesFailedError.describe([side, result]: SideFailure): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:103]
                   ↳ One side's line of the failure message.
                  └─> SidesFailedError.describeSignal(side: Side, signal: NodeJS.Signals, stderr: string): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:118]
                     ↳ A killed side's line, with the end of what it logged.
```

**11. `RunContextService.findUnmatchedSelection`** — depth 10 · exported

```text
🚀 RunContextService.findUnmatchedSelection(context: SelectionContext): UnmatchedSelection [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:244]
   ↳ Patterns and tags that matched no project, each probed alone.
  └─> RunContextService.matchSelection(context: SelectionContext): SelectionProbeMatch[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:255]
     ↳ The projects each `--projects` pattern and `--tags` tag names, each probed alone.
    └─> RunContextService.map(…)(…): { entry: string; kind: "projects" | "tags"; projects: NxProject[]; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:258]
      └─> RunContextService.selectProjects(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:179]
         ↳ Narrows every project to the `--projects` and `--tags` selection.
        └─> RunContextService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:184]
          └─> ConfigurationService.isProjectSelected(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:196]
             ↳ Whether a project is in the command line's selection.
            └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:73]
               ↳ Whether `--projects` or `--tags` names a project.
              └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93]
                 ↳ Whether a project's name or its root matches at least one glob.
                └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88]
                   ↳ Whether a project's name matches at least one of a list of globs.
                  └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
```

**12. `BoundaryCheckService.listProjects`** — depth 10 · orphan-root

```text
🚀 BoundaryCheckService.listProjects(…): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:187]
  └─> MeasurementService.listNestjsProjects(…): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:182]
     ↳ The NestJS projects, each with its own module graph to read.
    └─> NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:190]
       ↳ Keeps the NestJS projects, in input order, and describes each one.
      └─> NestjsProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:198]
        └─> NestjsSourceService.isNestjsProject(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:158]
           ↳ Whether a project is a NestJS one, by its tag or by what it contains.
          └─> NestjsSourceService.holdsNestjs(project: ProjectFolder, workingDirectory: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:61]
             ↳ Whether a project is one by its own manifest, or by an import of NestJS that a manifest above or its development…
            └─> NestjsSourceService.readListing(folder: string): NestjsListing [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:117]
               ↳ How a folder's manifest lists NestJS.
              └─> NestjsSourceService.some(…)(names: Record<string, unknown>): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:125]
                └─> isListed(names: object): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:52]
                   ↳ Whether a manifest's dependencies list NestJS.
                  └─> some(…)(name: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:53]
```

**13. `WorkspaceGraphsService.measure`** — depth ≥ 10 · orphan-root

```text
🚀 WorkspaceGraphsService.measure(): FileImportsWorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:104]
  └─> MeasurementService.measureFileImports(context: MeasurementContext, projects: NxProject[]): FileImportsWorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:273]
     ↳ The file imports of every TypeScript and Python project, as one graph.
    └─> MeasurementService.listTypescriptProjects(…): Measured<TypescriptProject, TypescriptImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:245]
       ↳ The TypeScript projects, each with its own file imports to read.
      └─> MeasurementService.listIncluded(context: MeasurementContext, projects: NxProject[]): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:108]
         ↳ The projects a level may read: all that `exclude` does not name.
        └─> MeasurementService.listExcluded(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:144]
           ↳ The projects that `exclude` names, which no level but the Nx one reads.
          └─> MeasurementService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:148]
            └─> ConfigurationService.isProjectExcluded(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:171]
               ↳ Whether `exclude` names a project, which no level but `nxProjects` then reads.
              └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93]
                 ↳ Whether a project's name or its root matches at least one glob.
                └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88]
                   ↳ Whether a project's name matches at least one of a list of globs.
                  └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
```

**14. `NestjsProjectService.listModuleClasses`** — depth ≥ 9 · exported

```text
🚀 NestjsProjectService.listModuleClasses(project: NestjsProject): Promise<Map<Type<unknown>, string>> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:224]
   ↳ Each module class of a project, with its declaring file.
  └─> NestjsProjectService.loadProject(…)(importFile: ImportFile): Promise<Map<Type<unknown>, string>> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:227]
    └─> ModuleClassesService.listModuleClasses(…): Promise<Map<Type<unknown>, string>> [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-classes/module-classes.service.ts:40]
       ↳ Each module class a project exports, with its declaring file's path from the project's folder.
      └─> NestjsSourceService.listModuleFiles(project: ModuleSource): ModuleFile[] [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:174]
         ↳ The files declaring a project's modules, sorted, its root module's included.
        └─> TypescriptService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:84]
           ↳ The compiler options of a project's configurations, which say where its imports lead.
          └─> TypescriptCompilerService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:133]
             ↳ The options of every configuration of a project; none of its own for one without any.
            └─> TypescriptProjectService.readConfigurations(project: TypescriptProject): TypescriptConfiguration[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:166]
               ↳ A project's configuration, or those it references where it names no file, as Nx writes it.
              └─> TypescriptProjectService.parseConfiguration(tsconfigPath: string): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:78]
                 ↳ Reads one configuration, following the `extends` chain. The file name is passed so diagnostics point at the right file.
                └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:79]
```

**15. `MeasurementService.listFileImportsProjects`** — depth 9 · exported

```text
🚀 MeasurementService.listFileImportsProjects(…): Measured<ProjectFolder, FileImportGraphs>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:158]
   ↳ The projects holding TypeScript or Python, each with the file imports of both to read.
  └─> MeasurementService.listPythonProjects(…): Measured<ProjectFolder, PythonImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:225]
     ↳ The Python projects, each with its own file imports to read.
    └─> PythonService.discoverProjects(…): ProjectFolder[] [projects/ic-suite/codependix/codependix-input/src/modules/python/python.service.ts:46]
       ↳ Filters an already-read list of Nx projects down to the Python ones, and describes each one.
      └─> PythonProjectService.discoverProjects(…): ProjectFolder[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:67]
         ↳ Keeps the Python projects, in input order, and describes each one.
        └─> PythonProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:73]
          └─> PythonProjectService.holdsPython(project: PythonProject): boolean [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:43]
             ↳ Whether a project declares itself a Python one, or has Python files and no TypeScript.
            └─> PythonProjectService.listFiles(project: PythonProject, pattern: RegExp): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:55]
               ↳ A project's own files of one kind, absolute and sorted.
              └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:101]
                 ↳ The files beneath a folder, absolute and sorted; none where it is missing.
                └─> ProjectFilesService.isEntered(folder: string, { excludedNames, nestedRoots }: ListFilesArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:58]
                   ↳ Whether a folder is the project's own, and not one of those excluded.
```

**16. `MeasurementService.listNestjsProjects`** — depth 9 · exported

```text
🚀 MeasurementService.listNestjsProjects(…): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:182]
   ↳ The NestJS projects, each with its own module graph to read.
  └─> NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:190]
     ↳ Keeps the NestJS projects, in input order, and describes each one.
    └─> NestjsProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:198]
      └─> NestjsSourceService.isNestjsProject(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:158]
         ↳ Whether a project is a NestJS one, by its tag or by what it contains.
        └─> NestjsSourceService.holdsNestjs(project: ProjectFolder, workingDirectory: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:61]
           ↳ Whether a project is one by its own manifest, or by an import of NestJS that a manifest above or its development…
          └─> NestjsSourceService.readListing(folder: string): NestjsListing [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:117]
             ↳ How a folder's manifest lists NestJS.
            └─> NestjsSourceService.some(…)(names: Record<string, unknown>): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:125]
              └─> isListed(names: object): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:52]
                 ↳ Whether a manifest's dependencies list NestJS.
                └─> some(…)(name: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:53]
```

**17. `MeasurementService.measureFileImports`** — depth ≥ 9 · exported

```text
🚀 MeasurementService.measureFileImports(context: MeasurementContext, projects: NxProject[]): FileImportsWorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:273]
   ↳ The file imports of every TypeScript and Python project, as one graph.
  └─> MeasurementService.listTypescriptProjects(…): Measured<TypescriptProject, TypescriptImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:245]
     ↳ The TypeScript projects, each with its own file imports to read.
    └─> MeasurementService.listIncluded(context: MeasurementContext, projects: NxProject[]): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:108]
       ↳ The projects a level may read: all that `exclude` does not name.
      └─> MeasurementService.listExcluded(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:144]
         ↳ The projects that `exclude` names, which no level but the Nx one reads.
        └─> MeasurementService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:148]
          └─> ConfigurationService.isProjectExcluded(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:171]
             ↳ Whether `exclude` names a project, which no level but `nxProjects` then reads.
            └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93]
               ↳ Whether a project's name or its root matches at least one glob.
              └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88]
                 ↳ Whether a project's name matches at least one of a list of globs.
                └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
```

**18. `RunContextService.build`** — depth ≥ 9 · exported

```text
🚀 RunContextService.build(…): Promise<GraphRunContext> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:199]
   ↳ Reads the configuration and project graph a run acts on. Called once per run, so every pass shares the one read.
  └─> RunContextService.resolveProjectSets(…): Pick<GraphRunContext, "buildProjects" | "selectedProjects"> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:151]
     ↳ Resolves the selection a run judges and the build set.
    └─> RunContextService.selectProjects(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:179]
       ↳ Narrows every project to the `--projects` and `--tags` selection.
      └─> RunContextService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:184]
        └─> ConfigurationService.isProjectSelected(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:196]
           ↳ Whether a project is in the command line's selection.
          └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:73]
             ↳ Whether `--projects` or `--tags` names a project.
            └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93]
               ↳ Whether a project's name or its root matches at least one glob.
              └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88]
                 ↳ Whether a project's name matches at least one of a list of globs.
                └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
```

**19. `RunContextService.matchSelection`** — depth 9 · exported

```text
🚀 RunContextService.matchSelection(context: SelectionContext): SelectionProbeMatch[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:255]
   ↳ The projects each `--projects` pattern and `--tags` tag names, each probed alone.
  └─> RunContextService.map(…)(…): { entry: string; kind: "projects" | "tags"; projects: NxProject[]; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:258]
    └─> RunContextService.selectProjects(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:179]
       ↳ Narrows every project to the `--projects` and `--tags` selection.
      └─> RunContextService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:184]
        └─> ConfigurationService.isProjectSelected(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:196]
           ↳ Whether a project is in the command line's selection.
          └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:73]
             ↳ Whether `--projects` or `--tags` names a project.
            └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93]
               ↳ Whether a project's name or its root matches at least one glob.
              └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88]
                 ↳ Whether a project's name matches at least one of a list of globs.
                └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
```

**20. `MeasurementService.read`** — depth ≥ 9 · orphan-root

```text
🚀 MeasurementService.read(): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:235]
  └─> MeasurementService.readOnce(…)(): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:236]
    └─> MeasurementService.buildFileImports(…)(): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:237]
      └─> PythonService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-input/src/modules/python/python.service.ts:38]
         ↳ Builds a Python project's internal file-level import Graph.
        └─> PythonImportGraphService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:88]
           ↳ Builds a Python project's internal file-level import Graph.
          └─> PythonProjectService.listSourceFileNames(project: PythonProject): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:85]
             ↳ Lists a project's own source files, absolute and sorted.
            └─> PythonProjectService.listFiles(project: PythonProject, pattern: RegExp): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:55]
               ↳ A project's own files of one kind, absolute and sorted.
              └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:101]
                 ↳ The files beneath a folder, absolute and sorted; none where it is missing.
                └─> ProjectFilesService.isEntered(folder: string, { excludedNames, nestedRoots }: ListFilesArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:58]
                   ↳ Whether a folder is the project's own, and not one of those excluded.
```

**21. `MeasurementService.read`** — depth ≥ 9 · orphan-root

```text
🚀 MeasurementService.read(): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:258]
  └─> MeasurementService.readOnce(…)(): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:259]
    └─> MeasurementService.buildFileImports(…)(): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:263]
      └─> TypescriptService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:44]
         ↳ Builds a project's internal file-level import Graph from its program.
        └─> TypescriptImportGraphService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:103]
           ↳ Builds a project's internal file-level import Graph from its programs.
          └─> TypescriptImportGraphService.resolveOwnedFiles(projectProgram: TypescriptProjectProgram): Map<string, TypescriptProgram> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:85]
             ↳ The real, absolute path of every file a project owns, with its program.
            └─> TypescriptImportGraphService.flatMap(…)(…): [string, TypescriptProgram][] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:89]
              └─> TypescriptImportGraphService.map(…)(fileName: string): [string, TypescriptProgram] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:92]
                └─> TypescriptProjectService.toRealPath(filePath: string): string [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:196]
                   ↳ Resolves a path through symlinks, which is how pnpm workspaces link.
```

**22. `BoundaryCheckService.listProjects`** — depth 9 · orphan-root

```text
🚀 BoundaryCheckService.listProjects(…): Measured<ProjectFolder, PythonImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:155]
  └─> MeasurementService.listPythonProjects(…): Measured<ProjectFolder, PythonImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:225]
     ↳ The Python projects, each with its own file imports to read.
    └─> PythonService.discoverProjects(…): ProjectFolder[] [projects/ic-suite/codependix/codependix-input/src/modules/python/python.service.ts:46]
       ↳ Filters an already-read list of Nx projects down to the Python ones, and describes each one.
      └─> PythonProjectService.discoverProjects(…): ProjectFolder[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:67]
         ↳ Keeps the Python projects, in input order, and describes each one.
        └─> PythonProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:73]
          └─> PythonProjectService.holdsPython(project: PythonProject): boolean [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:43]
             ↳ Whether a project declares itself a Python one, or has Python files and no TypeScript.
            └─> PythonProjectService.listFiles(project: PythonProject, pattern: RegExp): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:55]
               ↳ A project's own files of one kind, absolute and sorted.
              └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:101]
                 ↳ The files beneath a folder, absolute and sorted; none where it is missing.
                └─> ProjectFilesService.isEntered(folder: string, { excludedNames, nestedRoots }: ListFilesArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:58]
                   ↳ Whether a folder is the project's own, and not one of those excluded.
```

**23. `NestjsProjectService.discoverProjects`** — depth 8 · exported

```text
🚀 NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:190]
   ↳ Keeps the NestJS projects, in input order, and describes each one.
  └─> NestjsProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:198]
    └─> NestjsSourceService.isNestjsProject(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:158]
       ↳ Whether a project is a NestJS one, by its tag or by what it contains.
      └─> NestjsSourceService.holdsNestjs(project: ProjectFolder, workingDirectory: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:61]
         ↳ Whether a project is one by its own manifest, or by an import of NestJS that a manifest above or its development…
        └─> NestjsSourceService.readListing(folder: string): NestjsListing [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:117]
           ↳ How a folder's manifest lists NestJS.
          └─> NestjsSourceService.some(…)(names: Record<string, unknown>): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:125]
            └─> isListed(names: object): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:52]
               ↳ Whether a manifest's dependencies list NestJS.
              └─> some(…)(name: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:53]
```

**24. `BoundariesService.evaluate`** — depth 8 · exported

```text
🚀 BoundariesService.evaluate(args: EvaluateBoundariesArguments): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:214]
   ↳ Every violation one graph's rules report, in declaration order, so the report reads like the configuration.
  └─> BoundariesService.flatMap(…)(this: undefined, rule: CodependixBoundaryRule): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:215]
    └─> BoundariesService.evaluateAcyclicRule(…): BoundaryViolation[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:153]
       ↳ Reports each cycle the selected nodes still form, charged to every project on it.
      └─> BoundarySelectorService.selectIds(…): Set<string> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:72]
         ↳ The ids of every node a selector claims.
        └─> BoundarySelectorService.filter(…)(node: BoundaryNode): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:82]
          └─> BoundarySelectorService.matches(node: BoundaryNode, selector: CodependixBoundarySelector): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:56]
             ↳ Whether a selector claims a node.
            └─> BoundarySelectorService.matchesGlobs(…): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:28]
               ↳ Whether any of a node's values matches a list of globs, as one tag of many suffices.
              └─> BoundarySelectorService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:39]
```

**25. `MeasurementService.listPythonProjects`** — depth 8 · exported

```text
🚀 MeasurementService.listPythonProjects(…): Measured<ProjectFolder, PythonImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:225]
   ↳ The Python projects, each with its own file imports to read.
  └─> PythonService.discoverProjects(…): ProjectFolder[] [projects/ic-suite/codependix/codependix-input/src/modules/python/python.service.ts:46]
     ↳ Filters an already-read list of Nx projects down to the Python ones, and describes each one.
    └─> PythonProjectService.discoverProjects(…): ProjectFolder[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:67]
       ↳ Keeps the Python projects, in input order, and describes each one.
      └─> PythonProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:73]
        └─> PythonProjectService.holdsPython(project: PythonProject): boolean [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:43]
           ↳ Whether a project declares itself a Python one, or has Python files and no TypeScript.
          └─> PythonProjectService.listFiles(project: PythonProject, pattern: RegExp): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:55]
             ↳ A project's own files of one kind, absolute and sorted.
            └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:101]
               ↳ The files beneath a folder, absolute and sorted; none where it is missing.
              └─> ProjectFilesService.isEntered(folder: string, { excludedNames, nestedRoots }: ListFilesArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:58]
                 ↳ Whether a folder is the project's own, and not one of those excluded.
```

**26. `MeasurementService.listTypescriptProjects`** — depth 8 · exported

```text
🚀 MeasurementService.listTypescriptProjects(…): Measured<TypescriptProject, TypescriptImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:245]
   ↳ The TypeScript projects, each with its own file imports to read.
  └─> MeasurementService.listIncluded(context: MeasurementContext, projects: NxProject[]): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:108]
     ↳ The projects a level may read: all that `exclude` does not name.
    └─> MeasurementService.listExcluded(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:144]
       ↳ The projects that `exclude` names, which no level but the Nx one reads.
      └─> MeasurementService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:148]
        └─> ConfigurationService.isProjectExcluded(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:171]
           ↳ Whether `exclude` names a project, which no level but `nxProjects` then reads.
          └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93]
             ↳ Whether a project's name or its root matches at least one glob.
            └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88]
               ↳ Whether a project's name matches at least one of a list of globs.
              └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
```

**27. `ComparisonService.compare`** — depth ≥ 7 · exported

```text
🚀 ComparisonService.compare(args: CompareArguments): CodependixComparison [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:236]
   ↳ What the after side's dependencies and cycles differ from the before's.
  └─> ComparisonService.diff(graph: CodependixGraphType): ComparedGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:244]
    └─> ComparisonService.compareGraph(…): ComparedGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:86]
       ↳ The edges and cycles one graph gained and lost.
      └─> ComparisonService.compareCycles(…): { readonly changed: readonly ChangedCycle[]; readonly created: readonly (readonly MeasuredNode[])[]; readonly deleted: readonly (readonly MeasuredNode[])[]; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:42]
         ↳ Cycles matched by the members they share, two or more making them one.
        └─> ComparisonService.listOverlaps(…): (EarlierCycle & { readonly shared: number; })[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:119]
           ↳ The earlier sets sharing two or more members, most shared first.
          └─> ComparisonService.map(…)(…): { keys: ReadonlySet<string>; members: readonly MeasuredNode[]; shared: number; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:124]
            └─> ComparisonService.filter(…)(key: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:126]
```

**28. `MeasurementService.listExcluded`** — depth 6 · exported

```text
🚀 MeasurementService.listExcluded(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:144]
   ↳ The projects that `exclude` names, which no level but the Nx one reads.
  └─> MeasurementService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:148]
    └─> ConfigurationService.isProjectExcluded(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:171]
       ↳ Whether `exclude` names a project, which no level but `nxProjects` then reads.
      └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93]
         ↳ Whether a project's name or its root matches at least one glob.
        └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88]
           ↳ Whether a project's name matches at least one of a list of globs.
          └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
```

**29. `ProjectGraphsService.renderMarkdown`** — depth 6 · orphan-root

```text
🚀 ProjectGraphsService.renderMarkdown(): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:138]
  └─> MermaidService.renderFileImports(…): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:119]
     ↳ Renders a project's file imports, one diagram for each language it holds, named where it holds two.
    └─> MermaidService.renderPythonImportGraph(graph: PythonImportGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:233]
       ↳ Renders a Python import graph as a fenced mermaid diagram.
      └─> MermaidService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:241]
        └─> MermaidService.renderFileNode(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:63]
           ↳ Renders one file as a mermaid node, labelled with its path.
          └─> MermaidService.toFileIdentifier(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:102]
             ↳ Turns a file path into an identifier mermaid accepts.
```

**30. `WorkspaceGraphsService.measure`** — depth ≥ 6 · orphan-root

```text
🚀 WorkspaceGraphsService.measure(): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:140]
  └─> MeasurementService.measureNxProjects(…): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:307]
     ↳ The Nx dependencies among the projects, as one graph.
    └─> MeasurementService.readOnce(…)(): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:314]
      └─> WorkspaceGraphService.buildWorkspaceGraph(graph: NxProjectGraph, projects: NxProject[]): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:30]
         ↳ Builds the Workspace Graph from one read of the Nx project graph.
        └─> WorkspaceGraphService.toSorted(…)(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:38]
          └─> NeighborhoodService.compareEdges(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:114]
             ↳ Sorts edges by source then target so a rendered diagram never churns.
```

**31. `BoundarySelectorService.selectIds`** — depth 5 · exported

```text
🚀 BoundarySelectorService.selectIds(…): Set<string> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:72]
   ↳ The ids of every node a selector claims.
  └─> BoundarySelectorService.filter(…)(node: BoundaryNode): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:82]
    └─> BoundarySelectorService.matches(node: BoundaryNode, selector: CodependixBoundarySelector): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:56]
       ↳ Whether a selector claims a node.
      └─> BoundarySelectorService.matchesGlobs(…): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:28]
         ↳ Whether any of a node's values matches a list of globs, as one tag of many suffices.
        └─> BoundarySelectorService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:39]
```

**32. `MeasurementService.measureNxProjects`** — depth ≥ 5 · exported

```text
🚀 MeasurementService.measureNxProjects(…): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:307]
   ↳ The Nx dependencies among the projects, as one graph.
  └─> MeasurementService.readOnce(…)(): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:314]
    └─> WorkspaceGraphService.buildWorkspaceGraph(graph: NxProjectGraph, projects: NxProject[]): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:30]
       ↳ Builds the Workspace Graph from one read of the Nx project graph.
      └─> WorkspaceGraphService.toSorted(…)(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:38]
        └─> NeighborhoodService.compareEdges(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:114]
           ↳ Sorts edges by source then target so a rendered diagram never churns.
```

**33. `BoundaryFailureService.collect`** — depth 5 · exported

```text
🚀 BoundaryFailureService.collect(args: CollectFailureArguments): BoundaryCheckFailure [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:144]
   ↳ Collects one graph's failure, charged to its projects. `ownerProject` is set only when it names an uncharged project.
  └─> BoundaryFailureService.resolveOwnerProject(args: CollectFailureArguments): string | undefined [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:110]
     ↳ The project owning the first stack frame inside any charged project's dependency closure.
    └─> NeighborhoodService.resolveDependencyClosure(graph: NxProjectGraph, projectNames: readonly string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:166]
       ↳ Widens project names to their transitive dependencies, never dependents.
      └─> NeighborhoodService.sortNames(names: string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197]
         ↳ Sorts names into a stable order, dropping duplicates.
        └─> NeighborhoodService.toSorted(…)(first: string, second: string): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:198]
```

**34. `MeasurementService.read`** — depth ≥ 5 · orphan-root

```text
🚀 MeasurementService.read(): Neighborhood [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:210]
  └─> MeasurementService.readOnce(…)(): Neighborhood [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:214]
    └─> NeighborhoodService.buildNeighborhood(…): Neighborhood [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:51]
       ↳ One project's neighborhood among the projects given.
      └─> NeighborhoodService.sortNames(names: string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197]
         ↳ Sorts names into a stable order, dropping duplicates.
        └─> NeighborhoodService.toSorted(…)(first: string, second: string): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:198]
```

**35. `ProjectGraphsService.renderMarkdown`** — depth 5 · orphan-root

```text
🚀 ProjectGraphsService.renderMarkdown(): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:186]
  └─> MermaidService.renderNeighborhood(neighborhood: Neighborhood): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:183]
     ↳ Renders a neighborhood as a fenced mermaid diagram.
    └─> MermaidService.map(…)(nodeName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:196]
      └─> MermaidService.renderProjectNode(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:85]
         ↳ Declares one project node, labelled with the project name it stands for.
        └─> MermaidService.toProjectIdentifier(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:107]
           ↳ Turns a project name into an identifier mermaid accepts.
```

**36. `WorkspaceGraphsService.render`** — depth 5 · orphan-root

```text
🚀 WorkspaceGraphsService.render(graph: FileImportsWorkspaceGraph): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:109]
  └─> MermaidService.renderFileImportsWorkspaceGraph(workspaceGraph: FileImportsWorkspaceGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:141]
     ↳ Renders the whole-workspace file-level import graph as a mermaid diagram.
    └─> MermaidService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:151]
      └─> MermaidService.renderFileNode(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:63]
         ↳ Renders one file as a mermaid node, labelled with its path.
        └─> MermaidService.toFileIdentifier(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:102]
           ↳ Turns a file path into an identifier mermaid accepts.
```

**37. `WorkspaceGraphsService.render`** — depth 5 · orphan-root

```text
🚀 WorkspaceGraphsService.render(graph: NestjsModulesWorkspaceGraph): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:127]
  └─> MermaidService.renderNestjsModulesWorkspaceGraph(workspaceGraph: NestjsModulesWorkspaceGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:211]
     ↳ Renders the whole-workspace NestJS module graph as a mermaid diagram.
    └─> MermaidService.map(…)(moduleName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:221]
      └─> MermaidService.renderQualifiedModuleNode(qualifiedModuleName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:90]
         ↳ Renders one qualified module name as a mermaid node.
        └─> MermaidService.toQualifiedModuleIdentifier(qualifiedModuleName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:112]
           ↳ Turns a qualified module name into an identifier mermaid accepts.
```

**38. `WorkspaceGraphsService.render`** — depth 5 · orphan-root

```text
🚀 WorkspaceGraphsService.render(graph: WorkspaceGraph): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:145]
  └─> MermaidService.renderWorkspaceGraph(workspaceGraph: WorkspaceGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:263]
     ↳ Renders the Workspace Graph as a fenced mermaid diagram.
    └─> MermaidService.map(…)(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:271]
      └─> MermaidService.renderProjectNode(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:85]
         ↳ Declares one project node, labelled with the project name it stands for.
        └─> MermaidService.toProjectIdentifier(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:107]
           ↳ Turns a project name into an identifier mermaid accepts.
```

**39. `ModuleGraphService.buildGraph`** — depth 4 · exported

```text
🚀 ModuleGraphService.buildGraph(tree: NestjsExploredModule[], projectName: string): NestjsModuleGraph [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:108]
   ↳ Reduces an explored container to a Graph of its module imports.
  └─> ModuleGraphService.collectEdgesAndNodes(…): { connectedModuleNames: Set<string>; edges: NestjsModuleGraphEdge[]; nodes: NestjsModuleGraphNode[]; } [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:33]
     ↳ Walks the tree into the edges worth drawing and the nodes they touch.
    └─> ModuleGraphService.addNode(name: string, declaringFile: string): void [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:45]
      └─> ModuleGraphService.some(…)(node: NestjsModuleGraphNode): boolean [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:48]
```

**40. `BoundaryCyclesService.findCycles`** — depth 4 · exported

```text
🚀 BoundaryCyclesService.findCycles(args: FindCyclesArguments): BoundaryCycle[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:165]
   ↳ Every cycle inside the given node set. Nodes are walked in sorted order, so output is stable.
  └─> BoundaryCyclesService.walk(…): void [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:111]
     ↳ Walks one node's subtree depth-first, recording every cycle it closes.
    └─> BoundaryCyclesService.recordCycle(args: { source: string; state: CycleWalkState; target: string; }): void [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:93]
       ↳ Records the cycle closed by walking back to a node already on the path.
      └─> BoundaryCyclesService.buildCycleKey(path: readonly string[]): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:56]
         ↳ The node set a cycle spans. Two walks over the same nodes are one finding, not one per rotation.
```

**41. `FileImportsWorkspaceGraphService.buildWorkspaceGraph`** — depth 4 · exported

```text
🚀 FileImportsWorkspaceGraphService.buildWorkspaceGraph(…): FileImportsWorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:56]
   ↳ Builds the whole-workspace file-level import graph from every discovered TypeScript and Python project's own…
  └─> FileImportsWorkspaceGraphService.flatMap(…)(this: undefined, graph: PythonImportGraph): string[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:62]
    └─> FileImportsWorkspaceGraphService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:63]
      └─> FileImportsWorkspaceGraphService.qualifyFileName(projectName: string, fileName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:41]
         ↳ Qualifies a project-relative file name with the project it belongs to.
```

**42. `NestjsModulesWorkspaceGraphService.buildWorkspaceGraph`** — depth 4 · exported

```text
🚀 NestjsModulesWorkspaceGraphService.buildWorkspaceGraph(graphs: NestjsModuleGraph[]): NestjsModulesWorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:55]
   ↳ Builds the whole-workspace NestJS module graph from every discovered NestJS project's own already-built module graph.
  └─> NestjsModulesWorkspaceGraphService.flatMap(…)(this: undefined, graph: NestjsModuleGraph): string[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:59]
    └─> NestjsModulesWorkspaceGraphService.map(…)(node: NestjsModuleGraphNode): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:60]
      └─> NestjsModulesWorkspaceGraphService.qualifyModuleName(projectName: string, moduleName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:40]
         ↳ Qualifies a module's class name with the project it belongs to.
```

**43. `RunContextService.readWorkspace`** — depth ≥ 4 · exported

```text
🚀 RunContextService.readWorkspace(…): Promise<Pick<GraphRunContext, "graph" | "projects">> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:266]
   ↳ The Nx project graph, supplied or this process's own, and its projects.
  └─> NeighborhoodService.readProjects(graph: NxProjectGraph, workspaceRoot: string): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:140]
     ↳ Lists every project the graph knows. Only the workspace root's leaves out the files of those beneath it.
    └─> NeighborhoodService.map(…)(…): { absoluteRoot: string; name: string; nestedRoots: string[] | undefined; tags: string[]; } [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:146]
      └─> NeighborhoodService.filter(…)(root: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:154]
```

**44. `ProjectGraphsService.renderMarkdown`** — depth 4 · orphan-root

```text
🚀 ProjectGraphsService.renderMarkdown(): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:161]
  └─> MermaidService.renderModuleGraph(graph: NestjsModuleGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:160]
     ↳ Renders a project's NestJS module graph as a fenced mermaid diagram.
    └─> MermaidService.map(…)(node: NestjsModuleGraphNode): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:169]
      └─> MermaidService.renderModuleNode(moduleName: string, graph: NestjsModuleGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:68]
         ↳ Renders a module as a plain node, or a rounded one when it is ambient.
```

**45. `NeighborhoodService.buildNeighborhood`** — depth 3 · exported

```text
🚀 NeighborhoodService.buildNeighborhood(…): Neighborhood [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:51]
   ↳ One project's neighborhood among the projects given.
  └─> NeighborhoodService.sortNames(names: string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197]
     ↳ Sorts names into a stable order, dropping duplicates.
    └─> NeighborhoodService.toSorted(…)(first: string, second: string): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:198]
```

**46. `NeighborhoodService.readProjects`** — depth 3 · exported

```text
🚀 NeighborhoodService.readProjects(graph: NxProjectGraph, workspaceRoot: string): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:140]
   ↳ Lists every project the graph knows. Only the workspace root's leaves out the files of those beneath it.
  └─> NeighborhoodService.map(…)(…): { absoluteRoot: string; name: string; nestedRoots: string[] | undefined; tags: string[]; } [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:146]
    └─> NeighborhoodService.filter(…)(root: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:154]
```

**47. `NeighborhoodService.resolveDependencyClosure`** — depth 3 · exported

```text
🚀 NeighborhoodService.resolveDependencyClosure(graph: NxProjectGraph, projectNames: readonly string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:166]
   ↳ Widens project names to their transitive dependencies, never dependents.
  └─> NeighborhoodService.sortNames(names: string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197]
     ↳ Sorts names into a stable order, dropping duplicates.
    └─> NeighborhoodService.toSorted(…)(first: string, second: string): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:198]
```

**48. `NestjsProjectService.explainMissingModules`** — depth 3 · exported

```text
🚀 NestjsProjectService.explainMissingModules(project: NestjsProject): string [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:208]
   ↳ Why a project's container holds no module of its own.
  └─> NestjsSourceService.explainMissingModules(project: ModuleSource): string [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:149]
     ↳ Why a project has no module, as a log line says it.
    └─> NestjsSourceService.readSourceFolder({ absoluteRoot, sourceFolder, }: ModuleSource): string [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:132]
       ↳ The folder a project's modules are read from.
```

**49. `BoundarySelectorService.matches`** — depth 3 · exported

```text
🚀 BoundarySelectorService.matches(node: BoundaryNode, selector: CodependixBoundarySelector): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:56]
   ↳ Whether a selector claims a node.
  └─> BoundarySelectorService.matchesGlobs(…): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:28]
     ↳ Whether any of a node's values matches a list of globs, as one tag of many suffices.
    └─> BoundarySelectorService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:39]
```

**50. `WorkspaceGraphService.buildWorkspaceGraph`** — depth 3 · exported

```text
🚀 WorkspaceGraphService.buildWorkspaceGraph(graph: NxProjectGraph, projects: NxProject[]): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:30]
   ↳ Builds the Workspace Graph from one read of the Nx project graph.
  └─> WorkspaceGraphService.toSorted(…)(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:38]
    └─> NeighborhoodService.compareEdges(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:114]
       ↳ Sorts edges by source then target so a rendered diagram never churns.
```

**51. `BoundaryGraphService.buildNxGraph`** — depth 3 · exported

```text
🚀 BoundaryGraphService.buildNxGraph(…): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:70]
   ↳ Adapts the whole-workspace Nx graph, since a rule describes the whole graph.
  └─> BoundaryGraphService.map(…)(…): { id: string; path: string | undefined; project: string; tags: string[] | undefined; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:83]
    └─> describeRoot(…): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.constants.ts:36]
       ↳ A project's folder from the workspace root, which is `.` itself.
```

**52. `BoundaryCheckService.buildGraph`** — depth ≥ 3 · orphan-root

```text
🚀 BoundaryCheckService.buildGraph(project: Measured<{ name: string; }, TypescriptImportGraph>): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:151]
  └─> BoundaryGraphService.buildFileImportsGraph(graph: FileImportGraph, level: FileImportsLevel): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:31]
     ↳ Adapts one project's file-level import graph, the same in both languages.
    └─> BoundaryGraphService.map(…)(fileName: string): { id: string; path: string; project: string; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:38]
```

**53. `BoundaryCheckService.buildGraph`** — depth ≥ 3 · orphan-root

```text
🚀 BoundaryCheckService.buildGraph(…): Promise<BoundaryGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:180]
  └─> BoundaryGraphService.buildNestjsGraph(graph: NestjsModuleGraph): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:53]
     ↳ Adapts one project's NestJS module graph.
    └─> BoundaryGraphService.map(…)(node: NestjsModuleGraphNode): { id: string; path: string; project: string; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:57]
```

**54. `BranchComparisonService.environmentFor`** — depth 3 · orphan-root

```text
🚀 BranchComparisonService.environmentFor({ directory }: Snapshot, environment: NodeJS.ProcessEnv): NodeJS.ProcessEnv [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:81]
  └─> isolateNxEnvironment(environment: NodeJS.ProcessEnv, workspaceRoot: string): NodeJS.ProcessEnv [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:52]
     ↳ Points Nx at one side alone, dropping every inherited `NX_` variable.
    └─> filter(…)([name]: [string, string | undefined]): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:58]
```

**55. `ModuleGraphService.findAmbientModules`** — depth 2 · exported

```text
🚀 ModuleGraphService.findAmbientModules(tree: readonly NestjsExploredModule[]): Map<ModuleIdentity, string> [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:140]
   ↳ The modules all the others import, since a global module is registered into every module.
  └─> ModuleGraphService.identifyImport(…): ModuleIdentity [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:163]
     ↳ What tells one of a module's imports from another of the same name.
```

**56. `NeighborhoodService.readProjectGraph`** — depth ≥ 2 · exported

```text
🚀 NeighborhoodService.readProjectGraph(filePath?: string): Promise<NxProjectGraph> [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:125]
   ↳ Reads the working directory's project graph, or a supplied `nx graph --file` output, which is only shape-checked.
  └─> NeighborhoodService.isProjectGraph(value: unknown): value is NxProjectGraph [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:35]
     ↳ Whether a parsed file looks like a project graph at all.
```

**57. `NeighborhoodService.sortNames`** — depth 2 · exported

```text
🚀 NeighborhoodService.sortNames(names: string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197]
   ↳ Sorts names into a stable order, dropping duplicates.
  └─> NeighborhoodService.toSorted(…)(first: string, second: string): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:198]
```

**58. `BoundaryCyclesService.findComponents`** — depth 2 · exported

```text
🚀 BoundaryCyclesService.findComponents(edges: readonly BoundaryEdge[]): string[][] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:142]
   ↳ Every strongly connected set of two or more nodes, members sorted, in the order of their first member.
  └─> BoundaryCyclesService.flatMap(…)(this: undefined, { source, target }: BoundaryEdge): string[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:144]
```

**59. `MeasurementService.listNxProjects`** — depth 2 · exported

```text
🚀 MeasurementService.listNxProjects(…): Measured<NxProject, Neighborhood>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:202]
   ↳ The projects, each with the Nx dependencies touching it to read.
  └─> MeasurementService.map(…)({ name }: NxProject): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:206]
```

**60. `BoundaryGraphService.buildFileImportsGraph`** — depth 2 · exported

```text
🚀 BoundaryGraphService.buildFileImportsGraph(graph: FileImportGraph, level: FileImportsLevel): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:31]
   ↳ Adapts one project's file-level import graph, the same in both languages.
  └─> BoundaryGraphService.map(…)(fileName: string): { id: string; path: string; project: string; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:38]
```

**61. `BoundaryGraphService.buildNestjsGraph`** — depth 2 · exported

```text
🚀 BoundaryGraphService.buildNestjsGraph(graph: NestjsModuleGraph): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:53]
   ↳ Adapts one project's NestJS module graph.
  └─> BoundaryGraphService.map(…)(node: NestjsModuleGraphNode): { id: string; path: string; project: string; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:57]
```

**62. `PathQueryService.findShortestPath`** — depth 2 · exported

```text
🚀 PathQueryService.findShortestPath(…): string[] | null [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:98]
   ↳ Finds the shortest directed path between two nodes in a given edge set.
  └─> PathQueryService.flatMap(…)(…): string[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:107]
```

**63. `compareEdges`** — depth 2 · orphan-root

```text
🚀 compareEdges(…): number [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.constants.ts:19]
   ↳ Orders edges by source, then by target.
  └─> compareNodes(first: MeasuredNode, second: MeasuredNode): number [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.constants.ts:11]
     ↳ Orders nodes by name, then by declaring file.
```

**64. `ComparisonService.identify`** — depth 2 · orphan-root

```text
🚀 ComparisonService.identify(node: MeasuredNode): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:240]
  └─> identifyNode({ file, name }: MeasuredNode): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.constants.ts:27]
     ↳ A node's identity: its name, within the file declaring it.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `NeighborhoodService.buildNeighborhood` | 8 | `NeighborhoodService.map(…)`, `NeighborhoodService.collectEdges`, `NeighborhoodService.sortNames`, `NeighborhoodService.map(…)`, `NeighborhoodService.filter(…)`, `NeighborhoodService.map(…)`, `NeighborhoodService.filter(…)`, `NeighborhoodService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:51` |
| `BoundaryCheckService.runProjectLevel` | 8 | `BoundariesService.evaluate`, `BoundaryFailureService.collect`, `BoundaryCheckService.isHeldElsewhere`, `describeMissingProject`, `BoundaryCheckService.listExcluded`, `BoundaryCheckService.map(…)`, `BoundaryCheckService.filter(…)`, `BoundaryCheckService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:240` |
| `BoundaryCheckService.judgeBoundaries` | 8 | `BoundaryCheckService.isFileImports`, `BoundaryCheckService.runLevel`, `BoundaryCheckService.reportExcluded`, `BoundaryCheckService.judge`, `BoundaryCheckService.flatMap(…)`, `BoundaryCheckService.listLevels`, `BoundaryCheckService.map(…)`, `BoundaryCheckService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:298` |

<details>
<summary>225 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ComparisonService.listProjectFiles` | 8 | `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.listEnds`, `ComparisonService.flatMap(…)`, `ComparisonService.flatMap(…)`, `ComparisonService.flatMap(…)`, `ComparisonService.map(…)`, `ComparisonService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:133` |
| `BranchComparisonService.compareReferences` | 8 | `refuseEmptySelection`, `SnapshotsService.open`, `SnapshotsService.prepare`, `ProjectMovesService.pairProjects`, `BranchComparisonService.measureSides`, `ComparisonService.compare`, `FileMovesService.list`, `SnapshotsService.remove` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:178` |
| `ModuleGraphService.buildGraph` | 7 | `ModuleGraphService.findAmbientModules`, `ModuleGraphService.collectEdgesAndNodes`, `ModuleGraphService.toSorted(…)`, `ModuleGraphService.sortNames`, `ModuleGraphService.map(…)`, `ModuleGraphService.toSorted(…)`, `ModuleGraphService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:108` |
| `NestjsProjectService.bootProject` | 7 | `ModuleClassesService.loadRootModule`, `ModuleClassesService.listModuleClasses`, `NestjsProjectService.map(…)`, `createNestFactory`, `SyntheticRootModule.forModules`, `NestjsProjectService.exploreContainer`, `NestjsProjectService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:60` |
| `BoundaryCheckService.runNxLevel` | 7 | `BoundaryGraphService.buildNxGraph`, `MeasurementService.measureNxProjects`, `BoundaryCheckService.map(…)`, `BoundariesService.evaluate`, `BoundaryFailureService.collect`, `BoundaryCheckService.map(…)`, `BoundaryCheckService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:196` |
| `ComparisonService.compareCycles` | 7 | `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.listOverlaps`, `ComparisonService.filter(…)`, `ComparisonService.filter(…)`, `ComparisonService.map(…)`, `ComparisonService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:42` |
| `ComparisonService.compare` | 7 | `ComparisonService.rename`, `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.diff`, `ComparisonService.listProjectFiles`, `ComparisonService.filter(…)`, `ComparisonService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:236` |
| `RunContextService.build` | 7 | `RunContextService.loadConfiguration`, `RunContextService.readWorkspace`, `RunContextService.resolveProjectGraphPath`, `RunContextService.loadProjectConfigurations`, `RunContextService.resolveProjectSets`, `createBuiltGraphs`, `RunContextService.resolveEnabledGraphTypes` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:199` |
| `unionMatches` | 6 | `filter(…)`, `map(…)`, `MissingComparedProjectError.constructor`, `flatMap(…)`, `flatMap(…)`, `flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:89` |
| `BranchComparisonService.selectDirectories` | 6 | `BranchComparisonService.askSides`, `BranchComparisonService.readSides(…)`, `SidesService.readSides`, `unionMatches`, `BranchComparisonService.map(…)`, `BranchComparisonService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:143` |
| `RunService.runPasses` | 6 | `RunContextService.findUnmatchedSelection`, `ConfigurationService.touchesFiles`, `GraphRunService.exportGraphs`, `BoundaryCheckService.judgeBoundaries`, `RunService.buildBoundaryReport`, `CombinedOutputService.writeCombined` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:145` |
| `SideGraphsService.measure` | 6 | `SideGraphsService.readContext`, `ModuleImportsService.measure`, `SideGraphsService.describeGraph`, `SideGraphsService.collectFileImports`, `SideGraphsService.collectNxDependencies`, `SideGraphsService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:289` |
| `NestjsProjectService.exploreContainer` | 5 | `NestjsProjectService.some(…)`, `NestjsProjectService.filter(…)`, `NestjsProjectService.map(…)`, `NestjsProjectService.map(…)`, `classOf` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:109` |
| `BoundariesService.evaluateAccessRule` | 5 | `BoundariesService.indexNodes`, `BoundariesService.judgesEdge`, `BoundariesService.resolveNode`, `BoundarySelectorService.matches`, `BoundariesService.buildAccessViolation` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:117` |
| `WorkspaceGraphService.buildWorkspaceGraph` | 5 | `WorkspaceGraphService.map(…)`, `NeighborhoodService.collectEdges`, `WorkspaceGraphService.toSorted(…)`, `NeighborhoodService.sortNames`, `WorkspaceGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:30` |
| `MeasurementService.measureFileImports` | 5 | `MeasurementService.map(…)`, `MeasurementService.listTypescriptProjects`, `MeasurementService.map(…)`, `MeasurementService.listPythonProjects`, `FileImportsWorkspaceGraphService.buildWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:273` |
| `BoundaryFailureService.resolveOwnerProject` | 5 | `NeighborhoodService.resolveDependencyClosure`, `BoundaryFailureService.filter(…)`, `BoundaryFailureService.readStack`, `BoundaryFailureService.readFramePath`, `BoundaryFailureService.findProjectHolding` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:110` |
| `BranchComparisonService.measureSides` | 5 | `BranchComparisonService.askSides`, `BranchComparisonService.selectDirectories`, `BranchComparisonService.readSides(…)`, `SidesService.readSides`, `NothingComparedError.constructor` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:120` |
| `RunService.findPath` | 5 | `PathReportService.resolveFormat`, `RunService.guardRefusal(…)`, `RunService.guardRefusal`, `PathQueryService.query`, `PathReportService.render` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:185` |
| `describeError` | 5 | `filter(…)`, `map(…)`, `filter(…)`, `map(…)`, `namePlugin` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.constants.ts:19` |
| `ModuleImportsService.listModules` | 5 | `NeighborhoodService.resolveDependencyClosure`, `ModuleImportsService.filter(…)`, `MeasurementService.listNestjsProjects`, `NestjsProjectService.listModuleClasses`, `ModuleImportsService.describeModule` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:90` |
| `ModuleImportsService.measure` | 5 | `ModuleImportsService.map(…)`, `MeasurementService.listNestjsProjects`, `ModuleImportsService.measureProject`, `ModuleImportsService.keepCovered`, `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:155` |
| `SideGraphsService.readConfiguration` | 5 | `ConfigurationService.loadConfiguration`, `SideGraphsService.readOwnRootModules`, `SideGraphsService.map(…)`, `SideGraphsService.filter(…)`, `SideGraphsService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:143` |
| `NeighborhoodService.resolveDependencyClosure` | 4 | `NeighborhoodService.filter(…)`, `NeighborhoodService.filter(…)`, `NeighborhoodService.map(…)`, `NeighborhoodService.sortNames` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:166` |
| `BoundaryCyclesService.findComponents` | 4 | `BoundaryCyclesService.flatMap(…)`, `BoundaryCyclesService.buildAdjacency`, `BoundaryCyclesService.connect`, `BoundaryCyclesService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:142` |
| `BoundariesService.evaluateAcyclicRule` | 4 | `BoundariesService.indexNodes`, `BoundarySelectorService.selectIds`, `BoundaryCyclesService.findCycles`, `BoundariesService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:153` |
| `FileImportsWorkspaceGraphService.buildWorkspaceGraph` | 4 | `FileImportsWorkspaceGraphService.sortNames`, `FileImportsWorkspaceGraphService.flatMap(…)`, `FileImportsWorkspaceGraphService.toSorted(…)`, `FileImportsWorkspaceGraphService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:56` |
| `NestjsModulesWorkspaceGraphService.buildWorkspaceGraph` | 4 | `NestjsModulesWorkspaceGraphService.sortNames`, `NestjsModulesWorkspaceGraphService.flatMap(…)`, `NestjsModulesWorkspaceGraphService.toSorted(…)`, `NestjsModulesWorkspaceGraphService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:55` |
| `MeasurementService.buildModuleGraph` | 4 | `NestjsProjectService.exploreProject`, `ModuleGraphService.buildGraph`, `MeasurementService.reportEmpty`, `NestjsProjectService.explainMissingModules` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:85` |
| `MeasurementService.listFileImportsProjects` | 4 | `MeasurementService.byName`, `MeasurementService.listPythonProjects`, `MeasurementService.listTypescriptProjects`, `MeasurementService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:158` |
| `BoundaryCheckService.runLevel` | 4 | `BoundaryCheckService.isFileImports`, `BoundaryCheckService.runFileImportsLevel`, `BoundaryCheckService.runNestjsLevel`, `BoundaryCheckService.runNxLevel` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:163` |
| `ComparisonService.rename` | 4 | `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.renameGraph`, `ComparisonService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:170` |
| `RunContextService.resolveProjectSets` | 4 | `RunContextService.selectProjects`, `noProjectError`, `emptySelectionError`, `RunContextService.resolveBuildProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:151` |
| `ProjectGraphsService.exportProjects` | 4 | `ProjectGraphsService.resolveProjectOutput`, `DeliveryService.deliverGraphOutput`, `DeliveryService.renderJson`, `describeProjectFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:52` |
| `WorkspaceGraphsService.exportWorkspaceGraph` | 4 | `ConfigurationService.resolveForWorkspace`, `ConfigurationService.hasCommandLineSelection`, `DeliveryService.deliverGraphOutput`, `DeliveryService.renderJson` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:49` |
| `GraphRunService.exportGraphs` | 4 | `GraphRunService.exportNxGraphs`, `GraphRunService.exportNestjsGraphs`, `GraphRunService.exportImportGraphs`, `GraphRunService.collectCombinedGraphs` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:103` |
| `ModuleImportsService.keepCovered` | 4 | `ModuleImportsService.map(…)`, `ModuleImportsService.filter(…)`, `ModuleImportsService.filter(…)`, `ModuleImportsService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:63` |
| `SideGraphsService.collectNxDependencies` | 4 | `SideGraphsService.map(…)`, `SideGraphsService.map(…)`, `SideGraphsService.filter(…)`, `MeasurementService.measureNxProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:78` |
| `SideGraphsService.filter(…)` | 4 | `SideGraphsService.isHeld`, `ConfigurationService.isProjectExcluded`, `describeRoot`, `NestjsSourceService.isNestjsProject` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:165` |
| `SideGraphsService.readContext` | 4 | `SideGraphsService.readWorkspace`, `SideGraphsService.filter(…)`, `createBuiltGraphs`, `SideGraphsService.readConfiguration` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:193` |
| `SideGraphsService.matchSelection` | 4 | `ConfigurationService.loadConfiguration`, `SideGraphsService.readWorkspace`, `SideGraphsService.map(…)`, `RunContextService.matchSelection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:268` |
| `SideMeasurementService.measure` | 4 | `SideMeasurementService.readRequest`, `SideGraphsService.measure`, `SideGraphsService.matchSelection`, `SideMeasurementService.describeFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/side-measurement.service.ts:55` |
| `ModuleGraphService.collectEdgesAndNodes` | 3 | `ModuleGraphService.addNode`, `ModuleGraphService.identifyImport`, `ModuleGraphService.find(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:33` |
| `NeighborhoodService.readProjects` | 3 | `NeighborhoodService.map(…)`, `NeighborhoodService.toSorted(…)`, `NeighborhoodService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:140` |
| `BoundarySelectorService.selectIds` | 3 | `BoundarySelectorService.map(…)`, `BoundarySelectorService.map(…)`, `BoundarySelectorService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:72` |
| `BoundariesService.map(…)` | 3 | `BoundariesService.buildMessage`, `describeCycle`, `BoundariesService.chargeProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:165` |
| `MeasurementService.listNestjsProjects` | 3 | `MeasurementService.map(…)`, `NestjsProjectService.discoverProjects`, `MeasurementService.listIncluded` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:182` |
| `MeasurementService.listPythonProjects` | 3 | `MeasurementService.map(…)`, `PythonService.discoverProjects`, `MeasurementService.listIncluded` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:225` |
| `MeasurementService.listTypescriptProjects` | 3 | `MeasurementService.map(…)`, `TypescriptService.discoverProjects`, `MeasurementService.listIncluded` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:245` |
| `MeasurementService.readOnce(…)` | 3 | `MeasurementService.buildFileImports(…)`, `MeasurementService.buildFileImports`, `describeNoSource` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:259` |
| `MeasurementService.measureNxProjects` | 3 | `MeasurementService.readOnce(…)`, `MeasurementService.readOnce`, `MeasurementService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:307` |
| `ComparisonService.listOverlaps` | 3 | `ComparisonService.toSorted(…)`, `ComparisonService.filter(…)`, `ComparisonService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:119` |
| `PathQueryService.query` | 3 | `PathQueryService.queryNxProjects`, `PathQueryService.queryFileImports`, `PathQueryService.queryNestjsModules` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:120` |
| `RunContextService.resolveBuildProjects` | 3 | `NeighborhoodService.resolveDependencyClosure`, `RunContextService.map(…)`, `RunContextService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:101` |
| `ProjectGraphsService.resolveProjectOutput` | 3 | `ConfigurationService.resolveForProject`, `describeRoot`, `ProjectGraphsService.find(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:103` |
| `ProjectGraphsService.exportNestjsModulesProjects` | 3 | `ProjectGraphsService.exportProjects`, `ProjectGraphsService.map(…)`, `MeasurementService.listNestjsProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:154` |
| `GraphRunService.exportImportGraphs` | 3 | `GraphRunService.collectWorkspaceOutcome`, `ProjectGraphsService.exportFileImportsProjects`, `WorkspaceGraphsService.exportFileImportsWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:137` |
| `GraphRunService.exportNestjsGraphs` | 3 | `GraphRunService.collectWorkspaceOutcome`, `ProjectGraphsService.exportNestjsModulesProjects`, `WorkspaceGraphsService.exportNestjsModulesWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:147` |
| `GraphRunService.exportNxGraphs` | 3 | `GraphRunService.collectWorkspaceOutcome`, `ProjectGraphsService.exportNxProjectsGraphs`, `WorkspaceGraphsService.exportNxWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:157` |
| `RunService.measureWorkspace` | 3 | `RunService.guardRefusal(…)`, `RunService.guardRefusal`, `RunService.runPasses` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:228` |
| `RunService.guardRefusal(…)` | 3 | `ConfigurationService.selectMode`, `CombinedOutputService.resolveFormat`, `RunService.resolveContext` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:243` |
| `ModuleImportsService.measureProject` | 3 | `ModuleImportsService.listModules`, `ModuleGraphService.findAmbientModules`, `ModuleImportsService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:125` |
| `SideGraphsService.collectFileImports` | 3 | `SideGraphsService.flatMap(…)`, `MeasurementService.listTypescriptProjects`, `MeasurementService.listPythonProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:67` |
| `SideGraphsService.collectProjectImports` | 3 | `describeRoot`, `SideGraphsService.map(…)`, `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:93` |
| `SideGraphsService.describeGraph` | 3 | `SideGraphsService.map(…)`, `SideGraphsService.map(…)`, `BoundaryCyclesService.findComponents` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:117` |
| `NeighborhoodService.readProjectGraph` | 2 | `NeighborhoodService.isProjectGraph`, `InvalidProjectGraphError.constructor` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:125` |
| `NestjsProjectService.loadProject` | 2 | `NestjsProjectService.loadProject(…)`, `TypescriptService.loadProject` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:147` |
| `NestjsProjectService.discoverProjects` | 2 | `NestjsProjectService.map(…)`, `NestjsProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:190` |
| `NestjsProjectService.exploreProject` | 2 | `NestjsProjectService.loadProject(…)`, `NestjsProjectService.loadProject` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:213` |
| `NestjsProjectService.listModuleClasses` | 2 | `NestjsProjectService.loadProject(…)`, `NestjsProjectService.loadProject` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:224` |
| `BoundaryCyclesService.findCycles` | 2 | `BoundaryCyclesService.buildAdjacency`, `BoundaryCyclesService.walk` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:165` |
| `BoundariesService.buildAccessViolation` | 2 | `BoundariesService.buildMessage`, `BoundariesService.chargeProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:49` |
| `BoundariesService.chargeProjects` | 2 | `BoundariesService.map(…)`, `BoundariesService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:96` |
| `BoundariesService.flatMap(…)` | 2 | `BoundariesService.evaluateAcyclicRule`, `BoundariesService.evaluateAccessRule` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:215` |
| `MeasurementService.listIncluded` | 2 | `MeasurementService.listExcluded`, `MeasurementService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:108` |
| `MeasurementService.filter(…)` | 2 | `ConfigurationService.isProjectExcluded`, `describeRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:148` |
| `MeasurementService.read` | 2 | `MeasurementService.readOnce(…)`, `MeasurementService.readOnce` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:194` |
| `MeasurementService.listNxProjects` | 2 | `MeasurementService.map(…)`, `MeasurementService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:202` |
| `MeasurementService.read` | 2 | `MeasurementService.readOnce(…)`, `MeasurementService.readOnce` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:210` |
| `MeasurementService.read` | 2 | `MeasurementService.readOnce(…)`, `MeasurementService.readOnce` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:235` |
| `MeasurementService.readOnce(…)` | 2 | `MeasurementService.buildFileImports(…)`, `MeasurementService.buildFileImports` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:236` |
| `MeasurementService.read` | 2 | `MeasurementService.readOnce(…)`, `MeasurementService.readOnce` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:258` |
| `MeasurementService.buildFileImports(…)` | 2 | `TypescriptService.buildGraph`, `TypescriptService.buildProgram` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:263` |
| `MeasurementService.measureNestjsModules` | 2 | `MeasurementService.listNestjsProjects`, `NestjsModulesWorkspaceGraphService.buildWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:291` |
| `BoundaryFailureService.findProjectHolding` | 2 | `BoundaryFailureService.filter(…)`, `BoundaryFailureService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:37` |
| `BoundaryGraphService.buildNxGraph` | 2 | `BoundaryGraphService.map(…)`, `BoundaryGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:70` |
| `BoundaryCheckService.judge` | 2 | `BoundaryCheckService.map(…)`, `BoundaryCheckService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:91` |
| `BoundaryCheckService.listExcluded` | 2 | `MeasurementService.listExcluded`, `BoundaryCheckService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:106` |
| `BoundaryCheckService.listLevels` | 2 | `BoundaryCheckService.map(…)`, `BoundaryCheckService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:123` |
| `BoundaryCheckService.listProjects` | 2 | `MeasurementService.listPythonProjects`, `MeasurementService.listTypescriptProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:155` |
| `ComparisonService.compareGraph` | 2 | `ComparisonService.listMissing`, `ComparisonService.compareCycles` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:86` |
| `ComparisonService.listMissing` | 2 | `ComparisonService.map(…)`, `ComparisonService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:104` |
| `ComparisonService.map(…)` | 2 | `ComparisonService.filter(…)`, `ComparisonService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:160` |
| `ComparisonService.renameGraph` | 2 | `ComparisonService.map(…)`, `ComparisonService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:184` |
| `refuseEmptySelection` | 2 | `every(…)`, `EmptySelectionError.constructor` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:73` |
| `BranchComparisonService.askSides` | 2 | `BranchComparisonService.findOwnConfiguration`, `SidesService.exchange` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:60` |
| `PathQueryService.queryFileImports` | 2 | `MeasurementService.measureFileImports`, `PathQueryService.findShortestPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:24` |
| `PathQueryService.queryNestjsModules` | 2 | `MeasurementService.measureNestjsModules`, `PathQueryService.findShortestPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:38` |
| `PathQueryService.queryNxProjects` | 2 | `MeasurementService.measureNxProjects`, `PathQueryService.findShortestPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:54` |
| `PathQueryService.findShortestPath` | 2 | `PathQueryService.flatMap(…)`, `PathQueryService.searchBfs` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:98` |
| `RunContextService.filter(…)` | 2 | `ConfigurationService.isProjectSelected`, `describeRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:184` |
| `RunContextService.matchSelection` | 2 | `RunContextService.map(…)`, `ConfigurationService.listSelectionProbes` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:255` |
| `RunContextService.readWorkspace` | 2 | `NeighborhoodService.readProjectGraph`, `NeighborhoodService.readProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:266` |
| `ProjectGraphsService.exportFileImportsProjects` | 2 | `ProjectGraphsService.exportProjects`, `MeasurementService.listFileImportsProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:125` |
| `ProjectGraphsService.exportNxProjectsGraphs` | 2 | `ProjectGraphsService.exportProjects`, `MeasurementService.listNxProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:179` |
| `RunService.resolveContext` | 2 | `RunContextService.build`, `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:121` |
| `ModuleImportsService.flatMap(…)` | 2 | `ModuleGraphService.identifyImport`, `ModuleImportsService.place` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:137` |
| `SideGraphsService.map(…)` | 2 | `SideGraphsService.map(…)`, `SideGraphsService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:130` |
| `SideGraphsService.readOwnRootModules` | 2 | `ConfigurationService.loadConfiguration`, `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:217` |
| `SideGraphsService.readWorkspace` | 2 | `RunContextService.readWorkspace`, `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:248` |
| `ModuleGraphService.addNode` | 1 | `ModuleGraphService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:45` |
| `ModuleGraphService.sortNames` | 1 | `ModuleGraphService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:101` |
| `ModuleGraphService.toSorted(…)` | 1 | `ModuleGraphService.compareNodes` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:117` |
| `ModuleGraphService.toSorted(…)` | 1 | `ModuleGraphService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:126` |
| `ModuleGraphService.findAmbientModules` | 1 | `ModuleGraphService.identifyImport` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:140` |
| `NeighborhoodService.toSorted(…)` | 1 | `NeighborhoodService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:70` |
| `NeighborhoodService.map(…)` | 1 | `NeighborhoodService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:146` |
| `NeighborhoodService.sortNames` | 1 | `NeighborhoodService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197` |
| `NestjsProjectService.map(…)` | 1 | `classOf` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:134` |
| `NestjsProjectService.filter(…)` | 1 | `NestjsSourceService.isNestjsProject` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:198` |
| `NestjsProjectService.map(…)` | 1 | `NestjsProjectService.describeProject` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:204` |
| `NestjsProjectService.explainMissingModules` | 1 | `NestjsSourceService.explainMissingModules` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:208` |
| `NestjsProjectService.loadProject(…)` | 1 | `NestjsProjectService.bootProject` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:218` |
| `NestjsProjectService.loadProject(…)` | 1 | `ModuleClassesService.listModuleClasses` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:227` |
| `BoundaryCyclesService.recordCycle` | 1 | `BoundaryCyclesService.buildCycleKey` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:93` |
| `BoundaryCyclesService.walk` | 1 | `BoundaryCyclesService.recordCycle` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:111` |
| `BoundarySelectorService.matchesGlobs` | 1 | `BoundarySelectorService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:28` |
| `BoundarySelectorService.matches` | 1 | `BoundarySelectorService.matchesGlobs` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:56` |
| `BoundarySelectorService.filter(…)` | 1 | `BoundarySelectorService.matches` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:82` |
| `BoundariesService.map(…)` | 1 | `BoundariesService.resolveNode` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:103` |
| `BoundariesService.indexNodes` | 1 | `BoundariesService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:181` |
| `BoundariesService.evaluate` | 1 | `BoundariesService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:214` |
| `emptySelectionError` | 1 | `InputError.constructor` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.constants.ts:12` |
| `noProjectError` | 1 | `InputError.constructor` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.constants.ts:30` |
| `FileImportsWorkspaceGraphService.sortNames` | 1 | `FileImportsWorkspaceGraphService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:46` |
| `FileImportsWorkspaceGraphService.flatMap(…)` | 1 | `FileImportsWorkspaceGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:62` |
| `FileImportsWorkspaceGraphService.map(…)` | 1 | `FileImportsWorkspaceGraphService.qualifyFileName` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:63` |
| `FileImportsWorkspaceGraphService.flatMap(…)` | 1 | `FileImportsWorkspaceGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:69` |
| `FileImportsWorkspaceGraphService.map(…)` | 1 | `FileImportsWorkspaceGraphService.qualifyFileName` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:70` |
| `FileImportsWorkspaceGraphService.toSorted(…)` | 1 | `FileImportsWorkspaceGraphService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:75` |
| `NestjsModulesWorkspaceGraphService.sortNames` | 1 | `NestjsModulesWorkspaceGraphService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:45` |
| `NestjsModulesWorkspaceGraphService.flatMap(…)` | 1 | `NestjsModulesWorkspaceGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:59` |
| `NestjsModulesWorkspaceGraphService.map(…)` | 1 | `NestjsModulesWorkspaceGraphService.qualifyModuleName` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:60` |
| `NestjsModulesWorkspaceGraphService.flatMap(…)` | 1 | `NestjsModulesWorkspaceGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:66` |
| `NestjsModulesWorkspaceGraphService.map(…)` | 1 | `NestjsModulesWorkspaceGraphService.qualifyModuleName` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:67` |
| `NestjsModulesWorkspaceGraphService.toSorted(…)` | 1 | `NestjsModulesWorkspaceGraphService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:72` |
| `WorkspaceGraphService.toSorted(…)` | 1 | `NeighborhoodService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:38` |
| `MeasurementService.buildFileImports` | 1 | `MeasurementService.reportEmpty` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:73` |
| `MeasurementService.listExcluded` | 1 | `MeasurementService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:144` |
| `MeasurementService.byName` | 1 | `MeasurementService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:162` |
| `MeasurementService.readOnce(…)` | 1 | `MeasurementService.buildModuleGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:195` |
| `MeasurementService.readOnce(…)` | 1 | `NeighborhoodService.buildNeighborhood` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:214` |
| `MeasurementService.buildFileImports(…)` | 1 | `PythonService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:237` |
| `MeasurementService.readOnce(…)` | 1 | `WorkspaceGraphService.buildWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:314` |
| `BoundaryFailureService.readFramePath` | 1 | `BoundaryFailureService.readFrameLocation` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:81` |
| `BoundaryFailureService.collect` | 1 | `BoundaryFailureService.resolveOwnerProject` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:144` |
| `BoundaryGraphService.buildFileImportsGraph` | 1 | `BoundaryGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:31` |
| `BoundaryGraphService.buildNestjsGraph` | 1 | `BoundaryGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:53` |
| `BoundaryGraphService.map(…)` | 1 | `describeRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:83` |
| `BoundaryCheckService.isHeldElsewhere` | 1 | `BoundaryCheckService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:69` |
| `BoundaryCheckService.map(…)` | 1 | `BoundaryCheckService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:97` |
| `BoundaryCheckService.reportExcluded` | 1 | `BoundaryCheckService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:133` |
| `BoundaryCheckService.runFileImportsLevel` | 1 | `BoundaryCheckService.runProjectLevel` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:146` |
| `BoundaryCheckService.buildGraph` | 1 | `BoundaryGraphService.buildFileImportsGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:151` |
| `BoundaryCheckService.runNestjsLevel` | 1 | `BoundaryCheckService.runProjectLevel` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:176` |
| `BoundaryCheckService.buildGraph` | 1 | `BoundaryGraphService.buildNestjsGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:180` |
| `BoundaryCheckService.listProjects` | 1 | `MeasurementService.listNestjsProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:187` |
| `compareEdges` | 1 | `compareNodes` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.constants.ts:19` |
| `ComparisonService.map(…)` | 1 | `ComparisonService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:47` |
| `ComparisonService.listEnds` | 1 | `ComparisonService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:99` |
| `ComparisonService.map(…)` | 1 | `ComparisonService.identifyEdge` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:111` |
| `ComparisonService.filter(…)` | 1 | `ComparisonService.identifyEdge` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:114` |
| `ComparisonService.map(…)` | 1 | `ComparisonService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:124` |
| `ComparisonService.flatMap(…)` | 1 | `ComparisonService.listEnds` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:149` |
| `ComparisonService.flatMap(…)` | 1 | `ComparisonService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:153` |
| `ComparisonService.map(…)` | 1 | `ComparisonService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:206` |
| `ComparisonService.map(…)` | 1 | `ComparisonService.node` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:207` |
| `ComparisonService.map(…)` | 1 | `ComparisonService.node` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:209` |
| `ComparisonService.identify` | 1 | `identifyNode` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:240` |
| `ComparisonService.diff` | 1 | `ComparisonService.compareGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:244` |
| `isolateNxEnvironment` | 1 | `filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:52` |
| `isNamed` | 1 | `some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:95` |
| `filter(…)` | 1 | `isNamed` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:99` |
| `flatMap(…)` | 1 | `filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:105` |
| `BranchComparisonService.environmentFor` | 1 | `isolateNxEnvironment` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:81` |
| `BranchComparisonService.findOwnConfiguration` | 1 | `BranchComparisonService.find(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:108` |
| `BranchComparisonService.map(…)` | 1 | `ProjectMovesService.findFolderBefore` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:165` |
| `RunContextService.loadConfiguration` | 1 | `ConfigurationService.loadConfiguration` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:57` |
| `RunContextService.loadProjectConfigurations` | 1 | `RunContextService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:77` |
| `RunContextService.map(…)` | 1 | `ConfigurationService.loadProjectConfiguration` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:83` |
| `RunContextService.resolveEnabledGraphTypes` | 1 | `RunContextService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:125` |
| `RunContextService.selectProjects` | 1 | `RunContextService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:179` |
| `RunContextService.findUnmatchedSelection` | 1 | `RunContextService.matchSelection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:244` |
| `RunContextService.map(…)` | 1 | `RunContextService.selectProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:258` |
| `ProjectGraphsService.renderMarkdown` | 1 | `MermaidService.renderFileImports` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:138` |
| `ProjectGraphsService.renderMarkdown` | 1 | `MermaidService.renderModuleGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:161` |
| `ProjectGraphsService.renderMarkdown` | 1 | `MermaidService.renderNeighborhood` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:186` |
| `WorkspaceGraphsService.exportFileImportsWorkspaceGraph` | 1 | `WorkspaceGraphsService.exportWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:98` |
| `WorkspaceGraphsService.measure` | 1 | `MeasurementService.measureFileImports` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:104` |
| `WorkspaceGraphsService.render` | 1 | `MermaidService.renderFileImportsWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:109` |
| `WorkspaceGraphsService.exportNestjsModulesWorkspaceGraph` | 1 | `WorkspaceGraphsService.exportWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:116` |
| `WorkspaceGraphsService.measure` | 1 | `MeasurementService.measureNestjsModules` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:122` |
| `WorkspaceGraphsService.render` | 1 | `MermaidService.renderNestjsModulesWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:127` |
| `WorkspaceGraphsService.exportNxWorkspaceGraph` | 1 | `WorkspaceGraphsService.exportWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:134` |
| `WorkspaceGraphsService.measure` | 1 | `MeasurementService.measureNxProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:140` |
| `WorkspaceGraphsService.render` | 1 | `MermaidService.renderWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:145` |
| `GraphRunService.collectWorkspaceOutcome` | 1 | `describeProjectFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:77` |
| `RunService.buildBoundaryReport` | 1 | `RunService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:67` |
| `RunService.guardRefusal` | 1 | `RunService.readRejection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:88` |
| `RunService.guardRefusal(…)` | 1 | `RunService.resolveContext` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:213` |
| `map(…)` | 1 | `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.constants.ts:24` |
| `map(…)` | 1 | `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.constants.ts:35` |
| `ModuleImportsService.filter(…)` | 1 | `ModuleImportsService.touches` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:71` |
| `ModuleImportsService.filter(…)` | 1 | `ModuleImportsService.touches` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:86` |
| `ModuleImportsService.flatMap(…)` | 1 | `ModuleImportsService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:136` |
| `SideGraphsService.flatMap(…)` | 1 | `SideGraphsService.collectProjectImports` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:74` |
| `SideGraphsService.map(…)` | 1 | `nodeOfProject` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:85` |
| `SideGraphsService.map(…)` | 1 | `SideGraphsService.node` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:104` |
| `SideGraphsService.map(…)` | 1 | `identifyNode` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:120` |
| `SideGraphsService.flatMap(…)` | 1 | `SideGraphsService.find(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:179` |
| `SideGraphsService.find(…)` | 1 | `SideGraphsService.isHeld` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:180` |
| `SideGraphsService.filter(…)` | 1 | `describeRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:197` |
| `SideGraphsService.map(…)` | 1 | `SideGraphsService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:280` |
| `SideGraphsService.map(…)` | 1 | `describeRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:282` |
| `SideGraphsService.map(…)` | 1 | `describeRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:301` |

</details>
<!-- callidescope:end -->
