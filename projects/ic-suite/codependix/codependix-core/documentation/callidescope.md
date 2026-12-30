<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codependix/codependix-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 464 |
| Files | 110 |
| Calls traced | 555 |
| Call stacks | 76 |
| Deepest stack | 14 |
| Stacks through recursion | 8 |
| Unfollowable calls | 27 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 14 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `RunService.measureWorkspace`** — depth ≥ 14 · exported

```text
🚀 RunService.measureWorkspace(options: MeasureCommandOptions, workingDirectory: string): Promise<MeasureRun> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:227]
   ↳ Runs what the command line asked for. A refusal is the `rejection`; a fault is the `failure`.
  └─> RunService.runPasses(…): Promise<void> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:145]
     ↳ Runs a resolved mode's passes into `run`, then writes the combined output: every active graph's data, plus the boundary…
    └─> GraphRunService.exportGraphs(context: GraphRunContext): Promise<MeasureRunResult> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:103]
       ↳ Runs every configured graph export. Every pass is attempted, since the graph types are independent.
      └─> GraphRunService.exportNxGraphs(context: GraphRunContext): Promise<GraphTypePassOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:162]
         ↳ Exports the Nx graphs: each project's Neighborhood, then the Workspace Graph.
        └─> ProjectGraphsService.exportNxProjectsGraphs(context: GraphRunContext): Promise<GraphRunOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:161]
           ↳ Exports the Nx Neighborhood of every included project.
          └─> ProjectGraphsService.exportProjects(…): Promise<GraphRunOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:53]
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

**2. `BoundaryCheckService.judgeBoundaries`** — depth ≥ 12 · exported

```text
🚀 BoundaryCheckService.judgeBoundaries(context: BoundaryCheckContext): Promise<BoundaryCheckOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:210]
   ↳ Judges every level with rules and an enabled graph type.
  └─> BoundaryCheckService.runLevel(args: LevelCheckArguments): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:102]
     ↳ Builds one level's findings with whichever builder it needs.
    └─> BoundaryCheckService.runFileImportsLevel(…): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:77]
       ↳ Judges every project's file-level import graph in one language.
      └─> BoundaryCheckService.runProjectLevel(…): Promise<BoundaryLevelOutcome> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:174]
         ↳ Judges each build-set project at one level, isolating failures per project so one raise does not stop the rest.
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

**3. `RunService.findPath`** — depth ≥ 12 · exported

```text
🚀 RunService.findPath(…): Promise<PathRun> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:184]
   ↳ Finds the shortest connecting path between two nodes across the active graph levels.
  └─> RunService.guardRefusal(…)(): Promise<GraphRunContext> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:212]
    └─> RunService.resolveContext(…): Promise<GraphRunContext> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:121]
       ↳ Resolves the context every pass reads, from the configuration this run was given.
      └─> RunContextService.build(…): Promise<GraphRunContext> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:193]
         ↳ Reads the configuration and project graph a run acts on. Called once per run, so every pass shares the one read.
        └─> RunContextService.resolveProjectSets(…): Pick<GraphRunContext, "buildProjects" | "selectedProjects"> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:147]
           ↳ Resolves the selection a run judges and the build set.
          └─> RunContextService.selectProjects(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:173]
             ↳ Narrows every project to the `--projects` and `--tags` selection.
            └─> RunContextService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:178]
              └─> ConfigurationService.isProjectSelected(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:190]
                 ↳ Whether a project is in the command line's selection.
                └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:71]
                   ↳ Whether `--projects` or `--tags` names a project.
                  └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:91]
                     ↳ Whether a project's name or its root matches at least one glob.
                    └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:86]
                       ↳ Whether a project's name matches at least one of a list of globs.
                      └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:87]
```

<details>
<summary>73 more call stacks</summary>

**4. `BranchComparisonService.compareReferences`** — depth ≥ 11 · exported

```text
🚀 BranchComparisonService.compareReferences(args: CompareReferencesArguments): Promise<CodependixComparison> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:173]
   ↳ The dependencies and cycles the head has that the base lacks, and the reverse.
  └─> BranchComparisonService.measureSides(…): Promise<Record<Side, CodependixMeasurement>> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:121]
     ↳ Each side measured over the folders, a moved one under its old path before.
    └─> BranchComparisonService.selectDirectories(…): Promise<Partial<Record<Side, string[]>>> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:138]
       ↳ The folders each side covers: those `--projects` and `--tags` name on either, where that side has them.
      └─> BranchComparisonService.askSides(…): Promise<ExchangeResults<SideOutcome>> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:60]
         ↳ Runs the side script for both sides at once, each on its own workspace root.
        └─> SidesService.exchange(…): Promise<ExchangeResults<Output>> [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:275]
           ↳ Runs a script for each side at once, exchanging JSON files with it.
          └─> SidesService.settle(results: SideResults, scrub: (text: string) => string): SideResults [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:207]
             ↳ Passes both sides' logs on, then throws if either failed.
            └─> SidesService.requireSuccess(results: SideResults): SideResults [projects/common/processes/src/modules/snapshots/modules/sides/sides.service.ts:192]
               ↳ Throws once both have ended, if either did not exit 0.
              └─> SidesFailedError.constructor(failures: SideFailure[]): SidesFailedError [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:89]
                └─> SidesFailedError.map(…)(failure: SideFailure): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:91]
                  └─> SidesFailedError.describe([side, result]: SideFailure): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:97]
                     ↳ One side's line of the failure message.
                    └─> SidesFailedError.describeSignal(side: Side, signal: NodeJS.Signals, stderr: string): string [projects/common/processes/src/modules/snapshots/modules/sides/sides.constants.ts:112]
                       ↳ A killed side's line, with the end of what it logged.
```

**5. `SideMeasurementService.measure`** — depth ≥ 11 · orphan-root

```text
🚀 SideMeasurementService.measure(args: readonly string[]): Promise<void> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/side-measurement.service.ts:55]
   ↳ Does what the first file asks, and writes the outcome into the second.
  └─> SideGraphsService.matchSelection(args: MatchSelectionArguments): Promise<SelectionMatch[]> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:261]
     ↳ The project folders each `--projects` glob and `--tags` tag names here, matched as `measure` selects.
    └─> RunContextService.matchSelection(context: SelectionContext): SelectionProbeMatch[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:249]
       ↳ The projects each `--projects` pattern and `--tags` tag names, each probed alone.
      └─> RunContextService.map(…)(…): { entry: string; kind: "projects" | "tags"; projects: NxProject[]; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:252]
        └─> RunContextService.selectProjects(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:173]
           ↳ Narrows every project to the `--projects` and `--tags` selection.
          └─> RunContextService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:178]
            └─> ConfigurationService.isProjectSelected(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:190]
               ↳ Whether a project is in the command line's selection.
              └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:71]
                 ↳ Whether `--projects` or `--tags` names a project.
                └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:91]
                   ↳ Whether a project's name or its root matches at least one glob.
                  └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:86]
                     ↳ Whether a project's name matches at least one of a list of globs.
                    └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:87]
```

**6. `RunContextService.findUnmatchedSelection`** — depth 10 · exported

```text
🚀 RunContextService.findUnmatchedSelection(context: SelectionContext): UnmatchedSelection [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:238]
   ↳ Patterns and tags that matched no project, each probed alone.
  └─> RunContextService.matchSelection(context: SelectionContext): SelectionProbeMatch[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:249]
     ↳ The projects each `--projects` pattern and `--tags` tag names, each probed alone.
    └─> RunContextService.map(…)(…): { entry: string; kind: "projects" | "tags"; projects: NxProject[]; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:252]
      └─> RunContextService.selectProjects(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:173]
         ↳ Narrows every project to the `--projects` and `--tags` selection.
        └─> RunContextService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:178]
          └─> ConfigurationService.isProjectSelected(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:190]
             ↳ Whether a project is in the command line's selection.
            └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:71]
               ↳ Whether `--projects` or `--tags` names a project.
              └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:91]
                 ↳ Whether a project's name or its root matches at least one glob.
                └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:86]
                   ↳ Whether a project's name matches at least one of a list of globs.
                  └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:87]
```

**7. `RunContextService.build`** — depth ≥ 9 · exported

```text
🚀 RunContextService.build(…): Promise<GraphRunContext> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:193]
   ↳ Reads the configuration and project graph a run acts on. Called once per run, so every pass shares the one read.
  └─> RunContextService.resolveProjectSets(…): Pick<GraphRunContext, "buildProjects" | "selectedProjects"> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:147]
     ↳ Resolves the selection a run judges and the build set.
    └─> RunContextService.selectProjects(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:173]
       ↳ Narrows every project to the `--projects` and `--tags` selection.
      └─> RunContextService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:178]
        └─> ConfigurationService.isProjectSelected(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:190]
           ↳ Whether a project is in the command line's selection.
          └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:71]
             ↳ Whether `--projects` or `--tags` names a project.
            └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:91]
               ↳ Whether a project's name or its root matches at least one glob.
              └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:86]
                 ↳ Whether a project's name matches at least one of a list of globs.
                └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:87]
```

**8. `RunContextService.matchSelection`** — depth 9 · exported

```text
🚀 RunContextService.matchSelection(context: SelectionContext): SelectionProbeMatch[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:249]
   ↳ The projects each `--projects` pattern and `--tags` tag names, each probed alone.
  └─> RunContextService.map(…)(…): { entry: string; kind: "projects" | "tags"; projects: NxProject[]; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:252]
    └─> RunContextService.selectProjects(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:173]
       ↳ Narrows every project to the `--projects` and `--tags` selection.
      └─> RunContextService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:178]
        └─> ConfigurationService.isProjectSelected(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:190]
           ↳ Whether a project is in the command line's selection.
          └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:71]
             ↳ Whether `--projects` or `--tags` names a project.
            └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:91]
               ↳ Whether a project's name or its root matches at least one glob.
              └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:86]
                 ↳ Whether a project's name matches at least one of a list of globs.
                └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:87]
```

**9. `MeasurementService.read`** — depth ≥ 9 · orphan-root

```text
🚀 MeasurementService.read(): Promise<BuiltModuleGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:97]
  └─> MeasurementService.readOnce(…)(): Promise<BuiltModuleGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:98]
    └─> MeasurementService.buildModuleGraph(…): Promise<BuiltModuleGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:57]
       ↳ Explores a container, forgetting one that fails so that the next reader tries again.
      └─> NestjsProjectService.exploreProject(project: NestjsProject): Promise<NestjsExploredModule[]> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:199]
         ↳ Explores a project's container in preview mode and returns its tree.
        └─> NestjsProjectService.buildSyntheticRootModule(project: NestjsProject): Promise<DynamicModule> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:57]
           ↳ Roots a package that bootstraps nothing in every module it defines.
          └─> NestjsProjectService.findModuleFiles(project: NestjsProject): string[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:116]
             ↳ Finds every module definition file in a project's sources.
            └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:92]
               ↳ The files beneath a folder, absolute and sorted; none where it is missing.
              └─> ProjectFilesService.walk(args: ListFilesArguments): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:28]
                 ↳ Every file beneath a folder that the arguments ask for, unsorted.
                └─> ProjectFilesService.flatMap(…)(this: undefined, entry: Dirent<string>): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:30]
```

**10. `BoundariesService.evaluate`** — depth 8 · exported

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

**11. `PathQueryService.query`** — depth ≥ 8 · exported

```text
🚀 PathQueryService.query(args: PathQueryArguments): Promise<CombinedPathResults> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:120]
   ↳ Queries every enabled graph type for a connecting path between two nodes.
  └─> PathQueryService.queryFileImports(args: PathQueryArguments): null | string[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:24]
     ↳ Queries the file-imports workspace graph for a path between two files.
    └─> MeasurementService.measureFileImports(context: MeasurementContext, projects: NxProject[]): FileImportsWorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:160]
       ↳ The file imports of every TypeScript and Python project, as one graph.
      └─> MeasurementService.listTypescriptProjects(…): Measured<TypescriptProject, TypescriptImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:142]
         ↳ The TypeScript projects, each with its own file imports to read.
        └─> TypescriptService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:51]
           ↳ Filters an already-read list of Nx projects down to the ones carrying a tsconfig at `projectTsconfigPath` under their…
          └─> TypescriptProjectService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:102]
             ↳ Keeps Nx projects with a tsconfig at `projectTsconfigPath` under their root, in input order, which callers sort by name.
            └─> TypescriptProjectService.map(…)(project: ProjectFolder): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:110]
              └─> TypescriptProjectService.describeProject(…): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:86]
                 ↳ Describes a project, given the path of its tsconfig under its folder.
```

**12. `MeasurementService.read`** — depth ≥ 8 · orphan-root

```text
🚀 MeasurementService.read(): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:134]
  └─> MeasurementService.readOnce(…)(): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:135]
    └─> PythonService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/python/python.service.ts:34]
       ↳ Builds a Python project's internal file-level import Graph.
      └─> PythonImportGraphService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:88]
         ↳ Builds a Python project's internal file-level import Graph.
        └─> PythonProjectService.listSourceFileNames(project: PythonProject): string[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:53]
           ↳ Lists a project's own source files, absolute and sorted.
          └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:92]
             ↳ The files beneath a folder, absolute and sorted; none where it is missing.
            └─> ProjectFilesService.walk(args: ListFilesArguments): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:28]
               ↳ Every file beneath a folder that the arguments ask for, unsorted.
              └─> ProjectFilesService.flatMap(…)(this: undefined, entry: Dirent<string>): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:30]
```

**13. `ComparisonService.compare`** — depth ≥ 7 · exported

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

**14. `MeasurementService.read`** — depth ≥ 7 · orphan-root

```text
🚀 MeasurementService.read(): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:150]
  └─> MeasurementService.readOnce(…)(): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:151]
    └─> TypescriptService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:38]
       ↳ Builds a project's internal file-level import Graph from its program.
      └─> TypescriptImportGraphService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:95]
         ↳ Builds a project's internal file-level import Graph from its program.
        └─> TypescriptImportGraphService.resolveOwnedFileNames(projectProgram: TypescriptProjectProgram): Set<string> [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:82]
           ↳ Resolves the real, absolute file names a program owns.
          └─> TypescriptImportGraphService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:88]
            └─> TypescriptProjectService.toRealPath(filePath: string): string [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:114]
               ↳ Resolves a path through symlinks, which is how pnpm workspaces link.
```

**15. `WorkspaceGraphsService.measure`** — depth ≥ 7 · orphan-root

```text
🚀 WorkspaceGraphsService.measure(): FileImportsWorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:105]
  └─> MeasurementService.measureFileImports(context: MeasurementContext, projects: NxProject[]): FileImportsWorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:160]
     ↳ The file imports of every TypeScript and Python project, as one graph.
    └─> MeasurementService.listTypescriptProjects(…): Measured<TypescriptProject, TypescriptImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:142]
       ↳ The TypeScript projects, each with its own file imports to read.
      └─> TypescriptService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:51]
         ↳ Filters an already-read list of Nx projects down to the ones carrying a tsconfig at `projectTsconfigPath` under their…
        └─> TypescriptProjectService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:102]
           ↳ Keeps Nx projects with a tsconfig at `projectTsconfigPath` under their root, in input order, which callers sort by name.
          └─> TypescriptProjectService.map(…)(project: ProjectFolder): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:110]
            └─> TypescriptProjectService.describeProject(…): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:86]
               ↳ Describes a project, given the path of its tsconfig under its folder.
```

**16. `NestjsProjectService.exploreProject`** — depth ≥ 6 · exported

```text
🚀 NestjsProjectService.exploreProject(project: NestjsProject): Promise<NestjsExploredModule[]> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:199]
   ↳ Explores a project's container in preview mode and returns its tree.
  └─> NestjsProjectService.buildSyntheticRootModule(project: NestjsProject): Promise<DynamicModule> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:57]
     ↳ Roots a package that bootstraps nothing in every module it defines.
    └─> NestjsProjectService.findModuleFiles(project: NestjsProject): string[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:116]
       ↳ Finds every module definition file in a project's sources.
      └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:92]
         ↳ The files beneath a folder, absolute and sorted; none where it is missing.
        └─> ProjectFilesService.walk(args: ListFilesArguments): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:28]
           ↳ Every file beneath a folder that the arguments ask for, unsorted.
          └─> ProjectFilesService.flatMap(…)(this: undefined, entry: Dirent<string>): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:30]
```

**17. `PythonService.buildGraph`** — depth ≥ 6 · exported

```text
🚀 PythonService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/python/python.service.ts:34]
   ↳ Builds a Python project's internal file-level import Graph.
  └─> PythonImportGraphService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:88]
     ↳ Builds a Python project's internal file-level import Graph.
    └─> PythonProjectService.listSourceFileNames(project: PythonProject): string[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:53]
       ↳ Lists a project's own source files, absolute and sorted.
      └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:92]
         ↳ The files beneath a folder, absolute and sorted; none where it is missing.
        └─> ProjectFilesService.walk(args: ListFilesArguments): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:28]
           ↳ Every file beneath a folder that the arguments ask for, unsorted.
          └─> ProjectFilesService.flatMap(…)(this: undefined, entry: Dirent<string>): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:30]
```

**18. `MeasurementService.measureFileImports`** — depth ≥ 6 · exported

```text
🚀 MeasurementService.measureFileImports(context: MeasurementContext, projects: NxProject[]): FileImportsWorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:160]
   ↳ The file imports of every TypeScript and Python project, as one graph.
  └─> MeasurementService.listTypescriptProjects(…): Measured<TypescriptProject, TypescriptImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:142]
     ↳ The TypeScript projects, each with its own file imports to read.
    └─> TypescriptService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:51]
       ↳ Filters an already-read list of Nx projects down to the ones carrying a tsconfig at `projectTsconfigPath` under their…
      └─> TypescriptProjectService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:102]
         ↳ Keeps Nx projects with a tsconfig at `projectTsconfigPath` under their root, in input order, which callers sort by name.
        └─> TypescriptProjectService.map(…)(project: ProjectFolder): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:110]
          └─> TypescriptProjectService.describeProject(…): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:86]
             ↳ Describes a project, given the path of its tsconfig under its folder.
```

**19. `WorkspaceGraphsService.measure`** — depth ≥ 6 · orphan-root

```text
🚀 WorkspaceGraphsService.measure(): Promise<NestjsModulesWorkspaceGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:123]
  └─> MeasurementService.measureNestjsModules(…): Promise<NestjsModulesWorkspaceGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:178]
     ↳ The module imports of every NestJS project, as one graph.
    └─> MeasurementService.listNestjsProjects(…): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:89]
       ↳ The NestJS projects, each with its own module graph to read.
      └─> NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:187]
         ↳ Keeps the Nx projects tagged `framework:nestjs`, in input order, and describes each one.
        └─> NestjsProjectService.map(…)(project: ProjectFolder & { tags: string[]; }): NestjsProject [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:193]
          └─> NestjsProjectService.describeProject(…): NestjsProject [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:168]
             ↳ Describes a project, noting whether it bootstraps a root module.
```

**20. `WorkspaceGraphsService.measure`** — depth ≥ 6 · orphan-root

```text
🚀 WorkspaceGraphsService.measure(): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:141]
  └─> MeasurementService.measureNxProjects(…): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:194]
     ↳ The Nx dependencies among the projects, as one graph.
    └─> MeasurementService.readOnce(…)(): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:201]
      └─> WorkspaceGraphService.buildWorkspaceGraph(graph: NxProjectGraph, projects: NxProject[]): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:30]
         ↳ Builds the Workspace Graph from one read of the Nx project graph.
        └─> WorkspaceGraphService.toSorted(…)(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:38]
          └─> NeighborhoodService.compareEdges(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:114]
             ↳ Sorts edges by source then target so a rendered diagram never churns.
```

**21. `NestjsProjectService.listModuleClasses`** — depth ≥ 5 · exported

```text
🚀 NestjsProjectService.listModuleClasses(project: NestjsProject): Promise<Map<Type<unknown>, string>> [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:246]
   ↳ Each module class of a project, with its declaring file.
  └─> NestjsProjectService.findModuleFiles(project: NestjsProject): string[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:116]
     ↳ Finds every module definition file in a project's sources.
    └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:92]
       ↳ The files beneath a folder, absolute and sorted; none where it is missing.
      └─> ProjectFilesService.walk(args: ListFilesArguments): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:28]
         ↳ Every file beneath a folder that the arguments ask for, unsorted.
        └─> ProjectFilesService.flatMap(…)(this: undefined, entry: Dirent<string>): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:30]
```

**22. `PythonImportGraphService.buildGraph`** — depth ≥ 5 · exported

```text
🚀 PythonImportGraphService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:88]
   ↳ Builds a Python project's internal file-level import Graph.
  └─> PythonProjectService.listSourceFileNames(project: PythonProject): string[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:53]
     ↳ Lists a project's own source files, absolute and sorted.
    └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:92]
       ↳ The files beneath a folder, absolute and sorted; none where it is missing.
      └─> ProjectFilesService.walk(args: ListFilesArguments): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:28]
         ↳ Every file beneath a folder that the arguments ask for, unsorted.
        └─> ProjectFilesService.flatMap(…)(this: undefined, entry: Dirent<string>): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:30]
```

**23. `BoundarySelectorService.selectIds`** — depth 5 · exported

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

**24. `TypescriptService.buildGraph`** — depth ≥ 5 · exported

```text
🚀 TypescriptService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:38]
   ↳ Builds a project's internal file-level import Graph from its program.
  └─> TypescriptImportGraphService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:95]
     ↳ Builds a project's internal file-level import Graph from its program.
    └─> TypescriptImportGraphService.resolveOwnedFileNames(projectProgram: TypescriptProjectProgram): Set<string> [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:82]
       ↳ Resolves the real, absolute file names a program owns.
      └─> TypescriptImportGraphService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:88]
        └─> TypescriptProjectService.toRealPath(filePath: string): string [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:114]
           ↳ Resolves a path through symlinks, which is how pnpm workspaces link.
```

**25. `MeasurementService.listPythonProjects`** — depth 5 · exported

```text
🚀 MeasurementService.listPythonProjects(…): Measured<ProjectFolder, PythonImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:128]
   ↳ The Python projects, each with its own file imports to read.
  └─> PythonService.discoverProjects(…): ProjectFolder[] [projects/ic-suite/codependix/codependix-core/src/modules/python/python.service.ts:42]
     ↳ Filters an already-read list of Nx projects down to the ones tagged `language:python`, and describes each one.
    └─> PythonProjectService.discoverProjects(projects: (ProjectFolder & { tags: string[]; })[]): PythonProject[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:35]
       ↳ Keeps the Nx projects tagged `language:python`, in input order, and describes each one.
      └─> PythonProjectService.filter(…)(project: ProjectFolder & { tags: string[]; }): boolean [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:39]
        └─> PythonProjectService.isPythonProject(project: { tags: string[]; }): boolean [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:48]
           ↳ Reports whether a project's Nx tags mark it as a Python project.
```

**26. `MeasurementService.listTypescriptProjects`** — depth 5 · exported

```text
🚀 MeasurementService.listTypescriptProjects(…): Measured<TypescriptProject, TypescriptImportGraph>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:142]
   ↳ The TypeScript projects, each with its own file imports to read.
  └─> TypescriptService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:51]
     ↳ Filters an already-read list of Nx projects down to the ones carrying a tsconfig at `projectTsconfigPath` under their…
    └─> TypescriptProjectService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:102]
       ↳ Keeps Nx projects with a tsconfig at `projectTsconfigPath` under their root, in input order, which callers sort by name.
      └─> TypescriptProjectService.map(…)(project: ProjectFolder): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:110]
        └─> TypescriptProjectService.describeProject(…): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:86]
           ↳ Describes a project, given the path of its tsconfig under its folder.
```

**27. `MeasurementService.measureNestjsModules`** — depth ≥ 5 · exported

```text
🚀 MeasurementService.measureNestjsModules(…): Promise<NestjsModulesWorkspaceGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:178]
   ↳ The module imports of every NestJS project, as one graph.
  └─> MeasurementService.listNestjsProjects(…): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:89]
     ↳ The NestJS projects, each with its own module graph to read.
    └─> NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:187]
       ↳ Keeps the Nx projects tagged `framework:nestjs`, in input order, and describes each one.
      └─> NestjsProjectService.map(…)(project: ProjectFolder & { tags: string[]; }): NestjsProject [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:193]
        └─> NestjsProjectService.describeProject(…): NestjsProject [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:168]
           ↳ Describes a project, noting whether it bootstraps a root module.
```

**28. `MeasurementService.measureNxProjects`** — depth ≥ 5 · exported

```text
🚀 MeasurementService.measureNxProjects(…): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:194]
   ↳ The Nx dependencies among the projects, as one graph.
  └─> MeasurementService.readOnce(…)(): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:201]
    └─> WorkspaceGraphService.buildWorkspaceGraph(graph: NxProjectGraph, projects: NxProject[]): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:30]
       ↳ Builds the Workspace Graph from one read of the Nx project graph.
      └─> WorkspaceGraphService.toSorted(…)(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:38]
        └─> NeighborhoodService.compareEdges(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:114]
           ↳ Sorts edges by source then target so a rendered diagram never churns.
```

**29. `BoundaryFailureService.collect`** — depth 5 · exported

```text
🚀 BoundaryFailureService.collect(args: CollectFailureArguments): BoundaryCheckFailure [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:136]
   ↳ Collects one graph's failure, charged to its projects. `ownerProject` is set only when it names an uncharged project.
  └─> BoundaryFailureService.resolveOwnerProject(args: CollectFailureArguments): string | undefined [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:101]
     ↳ The project owning the first stack frame inside any charged project's dependency closure.
    └─> NeighborhoodService.resolveDependencyClosure(graph: NxProjectGraph, projectNames: readonly string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:166]
       ↳ Widens project names to their transitive dependencies, never dependents.
      └─> NeighborhoodService.sortNames(names: string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197]
         ↳ Sorts names into a stable order, dropping duplicates.
        └─> NeighborhoodService.toSorted(…)(first: string, second: string): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:198]
```

**30. `PythonImportGraphService.findTargets`** — depth 5 · orphan-root

```text
🚀 PythonImportGraphService.findTargets(sourceFileName: string): (string | undefined)[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:93]
  └─> PythonImportParserService.parseImportSpecifiers(source: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:150]
     ↳ Parses every module-level import statement in a Python source file.
    └─> PythonImportParserService.parseStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:118]
       ↳ Parses one joined statement into the module(s) it names.
      └─> PythonImportParserService.parseImportStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:97]
         ↳ Parses a joined `import <specifiers>` statement.
        └─> PythonImportParserService.map(…)(modulePath: string): { level: number; modulePath: string; } [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:114]
```

**31. `TypescriptImportGraphService.findTargets`** — depth 5 · orphan-root

```text
🚀 TypescriptImportGraphService.findTargets(sourceFileName: string): (string | undefined)[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:99]
  └─> TypescriptImportGraphService.findTargets(…): (string | undefined)[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:35]
     ↳ Every file one source file's import declarations lead to.
    └─> TypescriptImportGraphService.flatMap(…)(this: undefined, statement: ts.Statement): (string | undefined)[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:45]
      └─> TypescriptImportGraphService.resolveImportTarget(…): string | undefined [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:62]
         ↳ Resolves an import specifier to a real, absolute file path.
        └─> TypescriptProjectService.toRealPath(filePath: string): string [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:114]
           ↳ Resolves a path through symlinks, which is how pnpm workspaces link.
```

**32. `MeasurementService.read`** — depth ≥ 5 · orphan-root

```text
🚀 MeasurementService.read(): Neighborhood [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:113]
  └─> MeasurementService.readOnce(…)(): Neighborhood [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:117]
    └─> NeighborhoodService.buildNeighborhood(…): Neighborhood [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:51]
       ↳ One project's neighborhood among the projects given.
      └─> NeighborhoodService.sortNames(names: string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197]
         ↳ Sorts names into a stable order, dropping duplicates.
        └─> NeighborhoodService.toSorted(…)(first: string, second: string): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:198]
```

**33. `ProjectGraphsService.render`** — depth 5 · orphan-root

```text
🚀 ProjectGraphsService.render(graph: TypescriptImportGraph): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:133]
  └─> MermaidService.renderTypescriptImportGraph(graph: TypescriptImportGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:224]
     ↳ Renders a TypeScript import graph as a fenced mermaid diagram.
    └─> MermaidService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:232]
      └─> MermaidService.renderFileNode(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:61]
         ↳ Renders one file as a mermaid node, labelled with its path.
        └─> MermaidService.toFileIdentifier(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:100]
           ↳ Turns a file path into an identifier mermaid accepts.
```

**34. `ProjectGraphsService.render`** — depth 5 · orphan-root

```text
🚀 ProjectGraphsService.render(graph: Neighborhood): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:171]
  └─> MermaidService.renderNeighborhood(neighborhood: Neighborhood): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:159]
     ↳ Renders a neighborhood as a fenced mermaid diagram.
    └─> MermaidService.map(…)(nodeName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:172]
      └─> MermaidService.renderProjectNode(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:83]
         ↳ Declares one project node, labelled with the project name it stands for.
        └─> MermaidService.toProjectIdentifier(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:105]
           ↳ Turns a project name into an identifier mermaid accepts.
```

**35. `ProjectGraphsService.render`** — depth 5 · orphan-root

```text
🚀 ProjectGraphsService.render(graph: PythonImportGraph): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:187]
  └─> MermaidService.renderPythonImportGraph(graph: PythonImportGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:209]
     ↳ Renders a Python import graph as a fenced mermaid diagram.
    └─> MermaidService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:217]
      └─> MermaidService.renderFileNode(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:61]
         ↳ Renders one file as a mermaid node, labelled with its path.
        └─> MermaidService.toFileIdentifier(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:100]
           ↳ Turns a file path into an identifier mermaid accepts.
```

**36. `WorkspaceGraphsService.render`** — depth 5 · orphan-root

```text
🚀 WorkspaceGraphsService.render(graph: FileImportsWorkspaceGraph): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:110]
  └─> MermaidService.renderFileImportsWorkspaceGraph(workspaceGraph: FileImportsWorkspaceGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:117]
     ↳ Renders the whole-workspace file-level import graph as a mermaid diagram.
    └─> MermaidService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:127]
      └─> MermaidService.renderFileNode(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:61]
         ↳ Renders one file as a mermaid node, labelled with its path.
        └─> MermaidService.toFileIdentifier(fileName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:100]
           ↳ Turns a file path into an identifier mermaid accepts.
```

**37. `WorkspaceGraphsService.render`** — depth 5 · orphan-root

```text
🚀 WorkspaceGraphsService.render(graph: NestjsModulesWorkspaceGraph): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:128]
  └─> MermaidService.renderNestjsModulesWorkspaceGraph(workspaceGraph: NestjsModulesWorkspaceGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:187]
     ↳ Renders the whole-workspace NestJS module graph as a mermaid diagram.
    └─> MermaidService.map(…)(moduleName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:197]
      └─> MermaidService.renderQualifiedModuleNode(qualifiedModuleName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:88]
         ↳ Renders one qualified module name as a mermaid node.
        └─> MermaidService.toQualifiedModuleIdentifier(qualifiedModuleName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:110]
           ↳ Turns a qualified module name into an identifier mermaid accepts.
```

**38. `WorkspaceGraphsService.render`** — depth 5 · orphan-root

```text
🚀 WorkspaceGraphsService.render(graph: WorkspaceGraph): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:146]
  └─> MermaidService.renderWorkspaceGraph(workspaceGraph: WorkspaceGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:239]
     ↳ Renders the Workspace Graph as a fenced mermaid diagram.
    └─> MermaidService.map(…)(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:247]
      └─> MermaidService.renderProjectNode(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:83]
         ↳ Declares one project node, labelled with the project name it stands for.
        └─> MermaidService.toProjectIdentifier(projectName: string): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:105]
           ↳ Turns a project name into an identifier mermaid accepts.
```

**39. `ModuleGraphService.buildGraph`** — depth 4 · exported

```text
🚀 ModuleGraphService.buildGraph(tree: NestjsExploredModule[], projectName: string): NestjsModuleGraph [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:110]
   ↳ Reduces an explored container to a Graph of its module imports.
  └─> ModuleGraphService.collectEdgesAndNodes(…): { connectedModuleNames: Set<string>; edges: NestjsModuleGraphEdge[]; nodes: NestjsModuleGraphNode[]; } [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:35]
     ↳ Walks the tree into the edges worth drawing and the nodes they touch.
    └─> ModuleGraphService.addNode(name: string, declaringFile: string): void [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:47]
      └─> ModuleGraphService.some(…)(node: NestjsModuleGraphNode): boolean [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:50]
```

**40. `PythonImportParserService.parseImportSpecifiers`** — depth 4 · exported

```text
🚀 PythonImportParserService.parseImportSpecifiers(source: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:150]
   ↳ Parses every module-level import statement in a Python source file.
  └─> PythonImportParserService.parseStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:118]
     ↳ Parses one joined statement into the module(s) it names.
    └─> PythonImportParserService.parseImportStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:97]
       ↳ Parses a joined `import <specifiers>` statement.
      └─> PythonImportParserService.map(…)(modulePath: string): { level: number; modulePath: string; } [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:114]
```

**41. `PythonProjectService.listSourceFileNames`** — depth 4 · exported

```text
🚀 PythonProjectService.listSourceFileNames(project: PythonProject): string[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:53]
   ↳ Lists a project's own source files, absolute and sorted.
  └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:92]
     ↳ The files beneath a folder, absolute and sorted; none where it is missing.
    └─> ProjectFilesService.walk(args: ListFilesArguments): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:28]
       ↳ Every file beneath a folder that the arguments ask for, unsorted.
      └─> ProjectFilesService.flatMap(…)(this: undefined, entry: Dirent<string>): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:30]
```

**42. `PythonService.discoverProjects`** — depth 4 · exported

```text
🚀 PythonService.discoverProjects(…): ProjectFolder[] [projects/ic-suite/codependix/codependix-core/src/modules/python/python.service.ts:42]
   ↳ Filters an already-read list of Nx projects down to the ones tagged `language:python`, and describes each one.
  └─> PythonProjectService.discoverProjects(projects: (ProjectFolder & { tags: string[]; })[]): PythonProject[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:35]
     ↳ Keeps the Nx projects tagged `language:python`, in input order, and describes each one.
    └─> PythonProjectService.filter(…)(project: ProjectFolder & { tags: string[]; }): boolean [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:39]
      └─> PythonProjectService.isPythonProject(project: { tags: string[]; }): boolean [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:48]
         ↳ Reports whether a project's Nx tags mark it as a Python project.
```

**43. `BoundaryCyclesService.findCycles`** — depth 4 · exported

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

**44. `TypescriptImportGraphService.buildGraph`** — depth ≥ 4 · exported

```text
🚀 TypescriptImportGraphService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:95]
   ↳ Builds a project's internal file-level import Graph from its program.
  └─> TypescriptImportGraphService.resolveOwnedFileNames(projectProgram: TypescriptProjectProgram): Set<string> [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:82]
     ↳ Resolves the real, absolute file names a program owns.
    └─> TypescriptImportGraphService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:88]
      └─> TypescriptProjectService.toRealPath(filePath: string): string [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:114]
         ↳ Resolves a path through symlinks, which is how pnpm workspaces link.
```

**45. `TypescriptService.buildProgram`** — depth ≥ 4 · exported

```text
🚀 TypescriptService.buildProgram(project: TypescriptProject): TypescriptProjectProgram [projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:43]
   ↳ Builds one project's program, keeping the host and options alongside it.
  └─> TypescriptProjectService.buildProgram(project: TypescriptProject): TypescriptProjectProgram [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:67]
     ↳ Builds one project's program with its host and options, reading neither imports, which are resolved without it, nor…
    └─> TypescriptProjectService.parseConfiguration(project: TypescriptProject): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:37]
       ↳ Reads one project's compiler options, following the `extends` chain.
      └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:38]
```

**46. `TypescriptService.discoverProjects`** — depth 4 · exported

```text
🚀 TypescriptService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:51]
   ↳ Filters an already-read list of Nx projects down to the ones carrying a tsconfig at `projectTsconfigPath` under their…
  └─> TypescriptProjectService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:102]
     ↳ Keeps Nx projects with a tsconfig at `projectTsconfigPath` under their root, in input order, which callers sort by name.
    └─> TypescriptProjectService.map(…)(project: ProjectFolder): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:110]
      └─> TypescriptProjectService.describeProject(…): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:86]
         ↳ Describes a project, given the path of its tsconfig under its folder.
```

**47. `FileImportsWorkspaceGraphService.buildWorkspaceGraph`** — depth 4 · exported

```text
🚀 FileImportsWorkspaceGraphService.buildWorkspaceGraph(…): FileImportsWorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:56]
   ↳ Builds the whole-workspace file-level import graph from every discovered TypeScript and Python project's own…
  └─> FileImportsWorkspaceGraphService.flatMap(…)(this: undefined, graph: PythonImportGraph): string[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:62]
    └─> FileImportsWorkspaceGraphService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:63]
      └─> FileImportsWorkspaceGraphService.qualifyFileName(projectName: string, fileName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:41]
         ↳ Qualifies a project-relative file name with the project it belongs to.
```

**48. `NestjsModulesWorkspaceGraphService.buildWorkspaceGraph`** — depth 4 · exported

```text
🚀 NestjsModulesWorkspaceGraphService.buildWorkspaceGraph(graphs: NestjsModuleGraph[]): NestjsModulesWorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:55]
   ↳ Builds the whole-workspace NestJS module graph from every discovered NestJS project's own already-built module graph.
  └─> NestjsModulesWorkspaceGraphService.flatMap(…)(this: undefined, graph: NestjsModuleGraph): string[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:59]
    └─> NestjsModulesWorkspaceGraphService.map(…)(node: NestjsModuleGraphNode): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:60]
      └─> NestjsModulesWorkspaceGraphService.qualifyModuleName(projectName: string, moduleName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:40]
         ↳ Qualifies a module's class name with the project it belongs to.
```

**49. `MeasurementService.listNestjsProjects`** — depth 4 · exported

```text
🚀 MeasurementService.listNestjsProjects(…): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:89]
   ↳ The NestJS projects, each with its own module graph to read.
  └─> NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:187]
     ↳ Keeps the Nx projects tagged `framework:nestjs`, in input order, and describes each one.
    └─> NestjsProjectService.map(…)(project: ProjectFolder & { tags: string[]; }): NestjsProject [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:193]
      └─> NestjsProjectService.describeProject(…): NestjsProject [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:168]
         ↳ Describes a project, noting whether it bootstraps a root module.
```

**50. `RunContextService.readWorkspace`** — depth ≥ 4 · exported

```text
🚀 RunContextService.readWorkspace(…): Promise<Pick<GraphRunContext, "graph" | "projects">> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:260]
   ↳ The Nx project graph, supplied or this process's own, and its projects.
  └─> NeighborhoodService.readProjects(graph: NxProjectGraph, workspaceRoot: string): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:140]
     ↳ Lists every project the graph knows. Only the workspace root's leaves out the files of those beneath it.
    └─> NeighborhoodService.map(…)(…): { absoluteRoot: string; name: string; nestedRoots: string[] | undefined; tags: string[]; } [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:146]
      └─> NeighborhoodService.filter(…)(root: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:154]
```

**51. `ProjectGraphsService.render`** — depth 4 · orphan-root

```text
🚀 ProjectGraphsService.render(graph: NestjsModuleGraph): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:155]
  └─> MermaidService.renderModuleGraph(graph: NestjsModuleGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:136]
     ↳ Renders a project's NestJS module graph as a fenced mermaid diagram.
    └─> MermaidService.map(…)(node: NestjsModuleGraphNode): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:145]
      └─> MermaidService.renderModuleNode(moduleName: string, graph: NestjsModuleGraph): string [projects/ic-suite/codependix/codependix-output/src/modules/mermaid/mermaid.service.ts:66]
         ↳ Renders a module as a plain node, or a rounded one when it is ambient.
```

**52. `NeighborhoodService.buildNeighborhood`** — depth 3 · exported

```text
🚀 NeighborhoodService.buildNeighborhood(…): Neighborhood [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:51]
   ↳ One project's neighborhood among the projects given.
  └─> NeighborhoodService.sortNames(names: string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197]
     ↳ Sorts names into a stable order, dropping duplicates.
    └─> NeighborhoodService.toSorted(…)(first: string, second: string): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:198]
```

**53. `NeighborhoodService.readProjects`** — depth 3 · exported

```text
🚀 NeighborhoodService.readProjects(graph: NxProjectGraph, workspaceRoot: string): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:140]
   ↳ Lists every project the graph knows. Only the workspace root's leaves out the files of those beneath it.
  └─> NeighborhoodService.map(…)(…): { absoluteRoot: string; name: string; nestedRoots: string[] | undefined; tags: string[]; } [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:146]
    └─> NeighborhoodService.filter(…)(root: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:154]
```

**54. `NeighborhoodService.resolveDependencyClosure`** — depth 3 · exported

```text
🚀 NeighborhoodService.resolveDependencyClosure(graph: NxProjectGraph, projectNames: readonly string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:166]
   ↳ Widens project names to their transitive dependencies, never dependents.
  └─> NeighborhoodService.sortNames(names: string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197]
     ↳ Sorts names into a stable order, dropping duplicates.
    └─> NeighborhoodService.toSorted(…)(first: string, second: string): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:198]
```

**55. `ProjectFilesService.buildImportGraph`** — depth ≥ 3 · exported

```text
🚀 ProjectFilesService.buildImportGraph(…): TypescriptImportGraph [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:48]
   ↳ The imports between a project's own files, each once, told from its folder.
  └─> ProjectFilesService.map(…)(fileName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:73]
    └─> ProjectFilesService.relative(fileName: string): string [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:54]
```

**56. `ProjectFilesService.listFiles`** — depth 3 · exported

```text
🚀 ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:92]
   ↳ The files beneath a folder, absolute and sorted; none where it is missing.
  └─> ProjectFilesService.walk(args: ListFilesArguments): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:28]
     ↳ Every file beneath a folder that the arguments ask for, unsorted.
    └─> ProjectFilesService.flatMap(…)(this: undefined, entry: Dirent<string>): string[] (cycle) [projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:30]
```

**57. `NestjsProjectService.discoverProjects`** — depth 3 · exported

```text
🚀 NestjsProjectService.discoverProjects(…): NestjsProject[] [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:187]
   ↳ Keeps the Nx projects tagged `framework:nestjs`, in input order, and describes each one.
  └─> NestjsProjectService.map(…)(project: ProjectFolder & { tags: string[]; }): NestjsProject [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:193]
    └─> NestjsProjectService.describeProject(…): NestjsProject [projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:168]
       ↳ Describes a project, noting whether it bootstraps a root module.
```

**58. `PythonProjectService.discoverProjects`** — depth 3 · exported

```text
🚀 PythonProjectService.discoverProjects(projects: (ProjectFolder & { tags: string[]; })[]): PythonProject[] [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:35]
   ↳ Keeps the Nx projects tagged `language:python`, in input order, and describes each one.
  └─> PythonProjectService.filter(…)(project: ProjectFolder & { tags: string[]; }): boolean [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:39]
    └─> PythonProjectService.isPythonProject(project: { tags: string[]; }): boolean [projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:48]
       ↳ Reports whether a project's Nx tags mark it as a Python project.
```

**59. `BoundarySelectorService.matches`** — depth 3 · exported

```text
🚀 BoundarySelectorService.matches(node: BoundaryNode, selector: CodependixBoundarySelector): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:56]
   ↳ Whether a selector claims a node.
  └─> BoundarySelectorService.matchesGlobs(…): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:28]
     ↳ Whether any of a node's values matches a list of globs, as one tag of many suffices.
    └─> BoundarySelectorService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:39]
```

**60. `TypescriptProjectService.buildProgram`** — depth ≥ 3 · exported

```text
🚀 TypescriptProjectService.buildProgram(project: TypescriptProject): TypescriptProjectProgram [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:67]
   ↳ Builds one project's program with its host and options, reading neither imports, which are resolved without it, nor…
  └─> TypescriptProjectService.parseConfiguration(project: TypescriptProject): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:37]
     ↳ Reads one project's compiler options, following the `extends` chain.
    └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:38]
```

**61. `TypescriptProjectService.discoverProjects`** — depth 3 · exported

```text
🚀 TypescriptProjectService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:102]
   ↳ Keeps Nx projects with a tsconfig at `projectTsconfigPath` under their root, in input order, which callers sort by name.
  └─> TypescriptProjectService.map(…)(project: ProjectFolder): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:110]
    └─> TypescriptProjectService.describeProject(…): TypescriptProject [projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:86]
       ↳ Describes a project, given the path of its tsconfig under its folder.
```

**62. `WorkspaceGraphService.buildWorkspaceGraph`** — depth 3 · exported

```text
🚀 WorkspaceGraphService.buildWorkspaceGraph(graph: NxProjectGraph, projects: NxProject[]): WorkspaceGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:30]
   ↳ Builds the Workspace Graph from one read of the Nx project graph.
  └─> WorkspaceGraphService.toSorted(…)(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:38]
    └─> NeighborhoodService.compareEdges(first: NeighborhoodEdge, second: NeighborhoodEdge): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:114]
       ↳ Sorts edges by source then target so a rendered diagram never churns.
```

**63. `BoundaryGraphService.buildNxGraph`** — depth 3 · exported

```text
🚀 BoundaryGraphService.buildNxGraph(…): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:70]
   ↳ Adapts the whole-workspace Nx graph, since a rule describes the whole graph.
  └─> BoundaryGraphService.map(…)(…): { id: string; path: string | undefined; project: string; tags: string[] | undefined; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:83]
    └─> describeRoot(…): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.constants.ts:30]
       ↳ A project's folder from the workspace root, which is `.` itself.
```

**64. `BoundaryCheckService.buildGraph`** — depth ≥ 3 · orphan-root

```text
🚀 BoundaryCheckService.buildGraph(project: Measured<{ name: string; }, TypescriptImportGraph>): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:94]
  └─> BoundaryGraphService.buildFileImportsGraph(graph: FileImportGraph, level: FileImportsLevel): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:31]
     ↳ Adapts one project's file-level import graph, the same in both languages.
    └─> BoundaryGraphService.map(…)(fileName: string): { id: string; path: string; project: string; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:38]
```

**65. `BoundaryCheckService.buildGraph`** — depth ≥ 3 · orphan-root

```text
🚀 BoundaryCheckService.buildGraph(…): Promise<BoundaryGraph> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:119]
  └─> BoundaryGraphService.buildNestjsGraph(graph: NestjsModuleGraph): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:53]
     ↳ Adapts one project's NestJS module graph.
    └─> BoundaryGraphService.map(…)(node: NestjsModuleGraphNode): { id: string; path: string; project: string; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:57]
```

**66. `BranchComparisonService.environmentFor`** — depth 3 · orphan-root

```text
🚀 BranchComparisonService.environmentFor({ directory }: Snapshot, environment: NodeJS.ProcessEnv): NodeJS.ProcessEnv [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:81]
  └─> isolateNxEnvironment(environment: NodeJS.ProcessEnv, workspaceRoot: string): NodeJS.ProcessEnv [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:43]
     ↳ Points Nx at one side alone, dropping every inherited `NX_` variable.
    └─> filter(…)([name]: [string, string | undefined]): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:49]
```

**67. `ModuleGraphService.findAmbientModules`** — depth 2 · exported

```text
🚀 ModuleGraphService.findAmbientModules(tree: readonly NestjsExploredModule[]): Map<ModuleIdentity, string> [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:147]
   ↳ The modules all the others import, since a global module is registered into every module.
  └─> ModuleGraphService.identifyImport(…): ModuleIdentity [projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:170]
     ↳ What tells one of a module's imports from another of the same name.
```

**68. `NeighborhoodService.readProjectGraph`** — depth ≥ 2 · exported

```text
🚀 NeighborhoodService.readProjectGraph(filePath?: string): Promise<NxProjectGraph> [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:125]
   ↳ Reads the working directory's project graph, or a supplied `nx graph --file` output, which is only shape-checked.
  └─> NeighborhoodService.isProjectGraph(value: unknown): value is NxProjectGraph [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:35]
     ↳ Whether a parsed file looks like a project graph at all.
```

**69. `NeighborhoodService.sortNames`** — depth 2 · exported

```text
🚀 NeighborhoodService.sortNames(names: string[]): string[] [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197]
   ↳ Sorts names into a stable order, dropping duplicates.
  └─> NeighborhoodService.toSorted(…)(first: string, second: string): number [projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:198]
```

**70. `BoundaryCyclesService.findComponents`** — depth 2 · exported

```text
🚀 BoundaryCyclesService.findComponents(edges: readonly BoundaryEdge[]): string[][] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:142]
   ↳ Every strongly connected set of two or more nodes, members sorted, in the order of their first member.
  └─> BoundaryCyclesService.flatMap(…)(this: undefined, { source, target }: BoundaryEdge): string[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:144]
```

**71. `MeasurementService.listNxProjects`** — depth 2 · exported

```text
🚀 MeasurementService.listNxProjects(…): Measured<NxProject, Neighborhood>[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:105]
   ↳ The projects, each with the Nx dependencies touching it to read.
  └─> MeasurementService.map(…)({ name }: NxProject): string [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:109]
```

**72. `BoundaryGraphService.buildFileImportsGraph`** — depth 2 · exported

```text
🚀 BoundaryGraphService.buildFileImportsGraph(graph: FileImportGraph, level: FileImportsLevel): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:31]
   ↳ Adapts one project's file-level import graph, the same in both languages.
  └─> BoundaryGraphService.map(…)(fileName: string): { id: string; path: string; project: string; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:38]
```

**73. `BoundaryGraphService.buildNestjsGraph`** — depth 2 · exported

```text
🚀 BoundaryGraphService.buildNestjsGraph(graph: NestjsModuleGraph): BoundaryGraph [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:53]
   ↳ Adapts one project's NestJS module graph.
  └─> BoundaryGraphService.map(…)(node: NestjsModuleGraphNode): { id: string; path: string; project: string; } [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:57]
```

**74. `PathQueryService.findShortestPath`** — depth 2 · exported

```text
🚀 PathQueryService.findShortestPath(…): string[] | null [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:98]
   ↳ Finds the shortest directed path between two nodes in a given edge set.
  └─> PathQueryService.flatMap(…)(…): string[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:107]
```

**75. `compareEdges`** — depth 2 · orphan-root

```text
🚀 compareEdges(…): number [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.constants.ts:19]
   ↳ Orders edges by source, then by target.
  └─> compareNodes(first: MeasuredNode, second: MeasuredNode): number [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.constants.ts:11]
     ↳ Orders nodes by name, then by declaring file.
```

**76. `ComparisonService.identify`** — depth 2 · orphan-root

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
| `ComparisonService.listProjectFiles` | 8 | `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.listEnds`, `ComparisonService.flatMap(…)`, `ComparisonService.flatMap(…)`, `ComparisonService.flatMap(…)`, `ComparisonService.map(…)`, `ComparisonService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:133` |
| `BranchComparisonService.compareReferences` | 8 | `refuseEmptySelection`, `SnapshotsService.open`, `SnapshotsService.prepare`, `ProjectMovesService.pairProjects`, `BranchComparisonService.measureSides`, `ComparisonService.compare`, `FileMovesService.list`, `SnapshotsService.remove` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:173` |

<details>
<summary>246 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ModuleGraphService.buildGraph` | 7 | `ModuleGraphService.findAmbientModules`, `ModuleGraphService.collectEdgesAndNodes`, `ModuleGraphService.toSorted(…)`, `ModuleGraphService.sortNames`, `ModuleGraphService.map(…)`, `ModuleGraphService.toSorted(…)`, `ModuleGraphService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:110` |
| `ComparisonService.compareCycles` | 7 | `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.listOverlaps`, `ComparisonService.filter(…)`, `ComparisonService.filter(…)`, `ComparisonService.map(…)`, `ComparisonService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:42` |
| `ComparisonService.compare` | 7 | `ComparisonService.rename`, `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.diff`, `ComparisonService.listProjectFiles`, `ComparisonService.filter(…)`, `ComparisonService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:236` |
| `RunContextService.build` | 7 | `RunContextService.loadConfiguration`, `RunContextService.readWorkspace`, `RunContextService.resolveProjectGraphPath`, `RunContextService.loadProjectConfigurations`, `RunContextService.resolveProjectSets`, `createBuiltGraphs`, `RunContextService.resolveEnabledGraphTypes` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:193` |
| `NestjsProjectService.exploreProject` | 6 | `NestjsProjectService.buildSyntheticRootModule`, `NestjsProjectService.loadRootModule`, `NestjsProjectService.map(…)`, `NestjsProjectService.listModuleClasses`, `NestjsProjectService.exploreContainer`, `NestjsProjectService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:199` |
| `unionMatches` | 6 | `filter(…)`, `map(…)`, `MissingComparedProjectError.constructor`, `flatMap(…)`, `flatMap(…)`, `flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:80` |
| `BranchComparisonService.selectDirectories` | 6 | `BranchComparisonService.askSides`, `BranchComparisonService.readSides(…)`, `SidesService.readSides`, `unionMatches`, `BranchComparisonService.map(…)`, `BranchComparisonService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:138` |
| `RunService.runPasses` | 6 | `RunContextService.findUnmatchedSelection`, `ConfigurationService.touchesFiles`, `GraphRunService.exportGraphs`, `BoundaryCheckService.judgeBoundaries`, `RunService.buildBoundaryReport`, `CombinedOutputService.writeCombined` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:145` |
| `SideGraphsService.measure` | 6 | `SideGraphsService.readContext`, `ModuleImportsService.measure`, `SideGraphsService.describeGraph`, `SideGraphsService.collectFileImports`, `SideGraphsService.collectNxDependencies`, `SideGraphsService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:282` |
| `ProjectFilesService.buildImportGraph` | 5 | `ProjectFilesService.relative`, `ProjectFilesService.toSorted(…)`, `ProjectFilesService.map(…)`, `ProjectFilesService.toSorted(…)`, `ProjectFilesService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:48` |
| `NestjsProjectService.exploreContainer` | 5 | `NestjsProjectService.some(…)`, `NestjsProjectService.filter(…)`, `NestjsProjectService.map(…)`, `NestjsProjectService.map(…)`, `classOf` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:78` |
| `BoundariesService.evaluateAccessRule` | 5 | `BoundariesService.indexNodes`, `BoundariesService.judgesEdge`, `BoundariesService.resolveNode`, `BoundarySelectorService.matches`, `BoundariesService.buildAccessViolation` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:117` |
| `WorkspaceGraphService.buildWorkspaceGraph` | 5 | `WorkspaceGraphService.map(…)`, `NeighborhoodService.collectEdges`, `WorkspaceGraphService.toSorted(…)`, `NeighborhoodService.sortNames`, `WorkspaceGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/workspace-graph/workspace-graph.service.ts:30` |
| `MeasurementService.measureFileImports` | 5 | `MeasurementService.map(…)`, `MeasurementService.listTypescriptProjects`, `MeasurementService.map(…)`, `MeasurementService.listPythonProjects`, `FileImportsWorkspaceGraphService.buildWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:160` |
| `BoundaryCheckService.runNxLevel` | 5 | `BoundaryGraphService.buildNxGraph`, `MeasurementService.measureNxProjects`, `BoundariesService.evaluate`, `BoundaryFailureService.collect`, `BoundaryCheckService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:136` |
| `BoundaryCheckService.judgeBoundaries` | 5 | `BoundaryCheckService.isFileImports`, `BoundaryCheckService.runLevel`, `BoundaryCheckService.judge`, `BoundaryCheckService.flatMap(…)`, `BoundaryCheckService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:210` |
| `GraphRunService.exportGraphs` | 5 | `GraphRunService.exportNxGraphs`, `GraphRunService.exportNestjsGraphs`, `GraphRunService.exportImportGraphs`, `GraphRunService.exportPythonImportGraphs`, `GraphRunService.collectCombinedGraphs` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:103` |
| `RunService.findPath` | 5 | `PathReportService.resolveFormat`, `RunService.guardRefusal(…)`, `RunService.guardRefusal`, `PathQueryService.query`, `PathReportService.render` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:184` |
| `describeError` | 5 | `filter(…)`, `map(…)`, `filter(…)`, `map(…)`, `namePlugin` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.constants.ts:19` |
| `ModuleImportsService.listModules` | 5 | `NeighborhoodService.resolveDependencyClosure`, `ModuleImportsService.filter(…)`, `MeasurementService.listNestjsProjects`, `NestjsProjectService.listModuleClasses`, `ModuleImportsService.describeModule` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:90` |
| `ModuleImportsService.measure` | 5 | `ModuleImportsService.map(…)`, `MeasurementService.listNestjsProjects`, `ModuleImportsService.measureProject`, `ModuleImportsService.keepCovered`, `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:155` |
| `SideGraphsService.readConfiguration` | 5 | `ConfigurationService.loadConfiguration`, `SideGraphsService.readOwnRootModules`, `SideGraphsService.map(…)`, `SideGraphsService.filter(…)`, `SideGraphsService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:144` |
| `NeighborhoodService.resolveDependencyClosure` | 4 | `NeighborhoodService.filter(…)`, `NeighborhoodService.filter(…)`, `NeighborhoodService.map(…)`, `NeighborhoodService.sortNames` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:166` |
| `BoundaryCyclesService.findComponents` | 4 | `BoundaryCyclesService.flatMap(…)`, `BoundaryCyclesService.buildAdjacency`, `BoundaryCyclesService.connect`, `BoundaryCyclesService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:142` |
| `BoundariesService.evaluateAcyclicRule` | 4 | `BoundariesService.indexNodes`, `BoundarySelectorService.selectIds`, `BoundaryCyclesService.findCycles`, `BoundariesService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:153` |
| `FileImportsWorkspaceGraphService.buildWorkspaceGraph` | 4 | `FileImportsWorkspaceGraphService.sortNames`, `FileImportsWorkspaceGraphService.flatMap(…)`, `FileImportsWorkspaceGraphService.toSorted(…)`, `FileImportsWorkspaceGraphService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service.ts:56` |
| `NestjsModulesWorkspaceGraphService.buildWorkspaceGraph` | 4 | `NestjsModulesWorkspaceGraphService.sortNames`, `NestjsModulesWorkspaceGraphService.flatMap(…)`, `NestjsModulesWorkspaceGraphService.toSorted(…)`, `NestjsModulesWorkspaceGraphService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service.ts:55` |
| `BoundaryFailureService.resolveOwnerProject` | 4 | `NeighborhoodService.resolveDependencyClosure`, `BoundaryFailureService.filter(…)`, `BoundaryFailureService.readFramePath`, `BoundaryFailureService.findProjectHolding` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:101` |
| `BoundaryCheckService.runLevel` | 4 | `BoundaryCheckService.isFileImports`, `BoundaryCheckService.runFileImportsLevel`, `BoundaryCheckService.runNestjsLevel`, `BoundaryCheckService.runNxLevel` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:102` |
| `ComparisonService.rename` | 4 | `ComparisonService.map(…)`, `ComparisonService.map(…)`, `ComparisonService.renameGraph`, `ComparisonService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:170` |
| `BranchComparisonService.measureSides` | 4 | `BranchComparisonService.askSides`, `BranchComparisonService.selectDirectories`, `BranchComparisonService.readSides(…)`, `SidesService.readSides` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:121` |
| `ProjectGraphsService.exportProjects` | 4 | `ProjectGraphsService.resolveProjectOutput`, `DeliveryService.deliverGraphOutput`, `DeliveryService.renderJson`, `describeProjectFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:53` |
| `WorkspaceGraphsService.exportWorkspaceGraph` | 4 | `ConfigurationService.resolveForWorkspace`, `ConfigurationService.hasCommandLineSelection`, `DeliveryService.deliverGraphOutput`, `DeliveryService.renderJson` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:50` |
| `ModuleImportsService.keepCovered` | 4 | `ModuleImportsService.map(…)`, `ModuleImportsService.filter(…)`, `ModuleImportsService.filter(…)`, `ModuleImportsService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:63` |
| `SideGraphsService.collectNxDependencies` | 4 | `SideGraphsService.map(…)`, `SideGraphsService.map(…)`, `SideGraphsService.filter(…)`, `MeasurementService.measureNxProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:79` |
| `SideGraphsService.readContext` | 4 | `SideGraphsService.readWorkspace`, `SideGraphsService.filter(…)`, `createBuiltGraphs`, `SideGraphsService.readConfiguration` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:186` |
| `SideGraphsService.matchSelection` | 4 | `ConfigurationService.loadConfiguration`, `SideGraphsService.readWorkspace`, `SideGraphsService.map(…)`, `RunContextService.matchSelection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:261` |
| `SideMeasurementService.measure` | 4 | `SideMeasurementService.readRequest`, `SideGraphsService.measure`, `SideGraphsService.matchSelection`, `SideMeasurementService.describeFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/side-measurement.service.ts:55` |
| `ModuleGraphService.collectEdgesAndNodes` | 3 | `ModuleGraphService.addNode`, `ModuleGraphService.identifyImport`, `ModuleGraphService.find(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:35` |
| `NeighborhoodService.readProjects` | 3 | `NeighborhoodService.map(…)`, `NeighborhoodService.toSorted(…)`, `NeighborhoodService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:140` |
| `NestjsProjectService.buildSyntheticRootModule` | 3 | `NestjsProjectService.findModuleFiles`, `NestjsProjectService.loadModuleClasses`, `SyntheticRootModule.forModules` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:57` |
| `NestjsProjectService.loadModuleClasses` | 3 | `NestjsProjectService.importModuleFile`, `NestjsProjectService.map(…)`, `NestjsProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:137` |
| `PythonImportParserService.parseImportStatement` | 3 | `PythonImportParserService.map(…)`, `PythonImportParserService.filter(…)`, `PythonImportParserService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:97` |
| `PythonImportParserService.parseImportSpecifiers` | 3 | `PythonImportParserService.isTopLevelImportStart`, `PythonImportParserService.collectStatement`, `PythonImportParserService.parseStatement` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:150` |
| `BoundarySelectorService.selectIds` | 3 | `BoundarySelectorService.map(…)`, `BoundarySelectorService.map(…)`, `BoundarySelectorService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:72` |
| `BoundariesService.map(…)` | 3 | `BoundariesService.buildMessage`, `describeCycle`, `BoundariesService.chargeProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:165` |
| `TypescriptProjectService.parseConfiguration` | 3 | `TypescriptProjectService.readJsonConfigFile(…)`, `TypescriptProjectConfigurationError.constructor`, `TypescriptProjectService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:37` |
| `TypescriptImportGraphService.buildGraph` | 3 | `TypescriptImportGraphService.resolveOwnedFileNames`, `ProjectFilesService.buildImportGraph`, `TypescriptImportGraphService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:95` |
| `MeasurementService.measureNxProjects` | 3 | `MeasurementService.readOnce(…)`, `MeasurementService.readOnce`, `MeasurementService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:194` |
| `BoundaryCheckService.runFileImportsLevel` | 3 | `MeasurementService.listPythonProjects`, `MeasurementService.listTypescriptProjects`, `BoundaryCheckService.runProjectLevel` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:77` |
| `ComparisonService.listOverlaps` | 3 | `ComparisonService.toSorted(…)`, `ComparisonService.filter(…)`, `ComparisonService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:119` |
| `PathQueryService.query` | 3 | `PathQueryService.queryNxProjects`, `PathQueryService.queryFileImports`, `PathQueryService.queryNestjsModules` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:120` |
| `RunContextService.resolveBuildProjects` | 3 | `NeighborhoodService.resolveDependencyClosure`, `RunContextService.map(…)`, `RunContextService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:97` |
| `RunContextService.resolveProjectSets` | 3 | `RunContextService.selectProjects`, `emptySelectionError`, `RunContextService.resolveBuildProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:147` |
| `ProjectGraphsService.resolveProjectOutput` | 3 | `ConfigurationService.resolveForProject`, `describeRoot`, `ProjectGraphsService.find(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:101` |
| `ProjectGraphsService.exportNestjsModulesProjects` | 3 | `ProjectGraphsService.exportProjects`, `ProjectGraphsService.map(…)`, `MeasurementService.listNestjsProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:139` |
| `GraphRunService.exportImportGraphs` | 3 | `GraphRunService.collectWorkspaceOutcome`, `ProjectGraphsService.exportFileImportsProjects`, `WorkspaceGraphsService.exportFileImportsWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:142` |
| `GraphRunService.exportNestjsGraphs` | 3 | `GraphRunService.collectWorkspaceOutcome`, `ProjectGraphsService.exportNestjsModulesProjects`, `WorkspaceGraphsService.exportNestjsModulesWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:152` |
| `GraphRunService.exportNxGraphs` | 3 | `GraphRunService.collectWorkspaceOutcome`, `ProjectGraphsService.exportNxProjectsGraphs`, `WorkspaceGraphsService.exportNxWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:162` |
| `RunService.measureWorkspace` | 3 | `RunService.guardRefusal(…)`, `RunService.guardRefusal`, `RunService.runPasses` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:227` |
| `RunService.guardRefusal(…)` | 3 | `ConfigurationService.selectMode`, `CombinedOutputService.resolveFormat`, `RunService.resolveContext` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:242` |
| `ModuleImportsService.measureProject` | 3 | `ModuleImportsService.listModules`, `ModuleGraphService.findAmbientModules`, `ModuleImportsService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:125` |
| `SideGraphsService.collectFileImports` | 3 | `SideGraphsService.flatMap(…)`, `MeasurementService.listTypescriptProjects`, `MeasurementService.listPythonProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:68` |
| `SideGraphsService.collectProjectImports` | 3 | `describeRoot`, `SideGraphsService.map(…)`, `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:94` |
| `SideGraphsService.describeGraph` | 3 | `SideGraphsService.map(…)`, `SideGraphsService.map(…)`, `BoundaryCyclesService.findComponents` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:118` |
| `NeighborhoodService.readProjectGraph` | 2 | `NeighborhoodService.isProjectGraph`, `InvalidProjectGraphError.constructor` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:125` |
| `ProjectFilesService.listFiles` | 2 | `ProjectFilesService.toSorted(…)`, `ProjectFilesService.walk` | `projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:92` |
| `NestjsProjectService.discoverProjects` | 2 | `NestjsProjectService.map(…)`, `NestjsProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:187` |
| `NestjsProjectService.listModuleClasses` | 2 | `NestjsProjectService.findModuleFiles`, `NestjsProjectService.loadModuleClasses` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:246` |
| `PythonImportParserService.collectStatement` | 2 | `PythonImportParserService.stripComment`, `PythonImportParserService.countCharacter` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:34` |
| `PythonImportParserService.isTopLevelImportStart` | 2 | `PythonImportParserService.measureIndent`, `PythonImportParserService.stripComment` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:71` |
| `PythonImportParserService.parseStatement` | 2 | `PythonImportParserService.parseFromStatement`, `PythonImportParserService.parseImportStatement` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:118` |
| `PythonProjectService.discoverProjects` | 2 | `PythonProjectService.map(…)`, `PythonProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:35` |
| `PythonImportGraphService.buildGraph` | 2 | `PythonProjectService.listSourceFileNames`, `ProjectFilesService.buildImportGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:88` |
| `PythonImportGraphService.findTargets` | 2 | `PythonImportGraphService.map(…)`, `PythonImportParserService.parseImportSpecifiers` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:93` |
| `BoundaryCyclesService.findCycles` | 2 | `BoundaryCyclesService.buildAdjacency`, `BoundaryCyclesService.walk` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:165` |
| `BoundariesService.buildAccessViolation` | 2 | `BoundariesService.buildMessage`, `BoundariesService.chargeProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:49` |
| `BoundariesService.chargeProjects` | 2 | `BoundariesService.map(…)`, `BoundariesService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:96` |
| `BoundariesService.flatMap(…)` | 2 | `BoundariesService.evaluateAcyclicRule`, `BoundariesService.evaluateAccessRule` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:215` |
| `TypescriptProjectService.buildProgram` | 2 | `TypescriptProjectService.parseConfiguration`, `TypescriptProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:67` |
| `TypescriptProjectService.discoverProjects` | 2 | `TypescriptProjectService.map(…)`, `TypescriptProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:102` |
| `MeasurementService.buildModuleGraph` | 2 | `NestjsProjectService.exploreProject`, `ModuleGraphService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:57` |
| `MeasurementService.listNestjsProjects` | 2 | `MeasurementService.map(…)`, `NestjsProjectService.discoverProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:89` |
| `MeasurementService.read` | 2 | `MeasurementService.readOnce(…)`, `MeasurementService.readOnce` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:97` |
| `MeasurementService.listNxProjects` | 2 | `MeasurementService.map(…)`, `MeasurementService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:105` |
| `MeasurementService.read` | 2 | `MeasurementService.readOnce(…)`, `MeasurementService.readOnce` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:113` |
| `MeasurementService.listPythonProjects` | 2 | `MeasurementService.map(…)`, `PythonService.discoverProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:128` |
| `MeasurementService.read` | 2 | `MeasurementService.readOnce(…)`, `MeasurementService.readOnce` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:134` |
| `MeasurementService.listTypescriptProjects` | 2 | `MeasurementService.map(…)`, `TypescriptService.discoverProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:142` |
| `MeasurementService.read` | 2 | `MeasurementService.readOnce(…)`, `MeasurementService.readOnce` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:150` |
| `MeasurementService.readOnce(…)` | 2 | `TypescriptService.buildGraph`, `TypescriptService.buildProgram` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:151` |
| `MeasurementService.measureNestjsModules` | 2 | `MeasurementService.listNestjsProjects`, `NestjsModulesWorkspaceGraphService.buildWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:178` |
| `BoundaryFailureService.findProjectHolding` | 2 | `BoundaryFailureService.filter(…)`, `BoundaryFailureService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:37` |
| `BoundaryGraphService.buildNxGraph` | 2 | `BoundaryGraphService.map(…)`, `BoundaryGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:70` |
| `BoundaryCheckService.judge` | 2 | `BoundaryCheckService.map(…)`, `BoundaryCheckService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:62` |
| `BoundaryCheckService.runNestjsLevel` | 2 | `BoundaryCheckService.runProjectLevel`, `MeasurementService.listNestjsProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:115` |
| `BoundaryCheckService.runProjectLevel` | 2 | `BoundariesService.evaluate`, `BoundaryFailureService.collect` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:174` |
| `ComparisonService.compareGraph` | 2 | `ComparisonService.listMissing`, `ComparisonService.compareCycles` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:86` |
| `ComparisonService.listMissing` | 2 | `ComparisonService.map(…)`, `ComparisonService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:104` |
| `ComparisonService.map(…)` | 2 | `ComparisonService.filter(…)`, `ComparisonService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:160` |
| `ComparisonService.renameGraph` | 2 | `ComparisonService.map(…)`, `ComparisonService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/comparison.service.ts:184` |
| `refuseEmptySelection` | 2 | `every(…)`, `EmptySelectionError.constructor` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:64` |
| `BranchComparisonService.askSides` | 2 | `BranchComparisonService.findOwnConfiguration`, `SidesService.exchange` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:60` |
| `PathQueryService.queryFileImports` | 2 | `MeasurementService.measureFileImports`, `PathQueryService.findShortestPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:24` |
| `PathQueryService.queryNestjsModules` | 2 | `MeasurementService.measureNestjsModules`, `PathQueryService.findShortestPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:38` |
| `PathQueryService.queryNxProjects` | 2 | `MeasurementService.measureNxProjects`, `PathQueryService.findShortestPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:54` |
| `PathQueryService.findShortestPath` | 2 | `PathQueryService.flatMap(…)`, `PathQueryService.searchBfs` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/path-query/path-query.service.ts:98` |
| `RunContextService.filter(…)` | 2 | `ConfigurationService.isProjectSelected`, `describeRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:178` |
| `RunContextService.matchSelection` | 2 | `RunContextService.map(…)`, `ConfigurationService.listSelectionProbes` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:249` |
| `RunContextService.readWorkspace` | 2 | `NeighborhoodService.readProjectGraph`, `NeighborhoodService.readProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:260` |
| `ProjectGraphsService.exportFileImportsProjects` | 2 | `ProjectGraphsService.exportProjects`, `MeasurementService.listTypescriptProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:123` |
| `ProjectGraphsService.exportNxProjectsGraphs` | 2 | `ProjectGraphsService.exportProjects`, `MeasurementService.listNxProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:161` |
| `ProjectGraphsService.exportPythonImportsProjects` | 2 | `ProjectGraphsService.exportProjects`, `MeasurementService.listPythonProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:177` |
| `RunService.resolveContext` | 2 | `RunContextService.build`, `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:121` |
| `ModuleImportsService.flatMap(…)` | 2 | `ModuleGraphService.identifyImport`, `ModuleImportsService.place` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:137` |
| `SideGraphsService.map(…)` | 2 | `SideGraphsService.map(…)`, `SideGraphsService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:131` |
| `SideGraphsService.filter(…)` | 2 | `NestjsProjectService.isNestjsProject`, `SideGraphsService.isHeld` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:166` |
| `SideGraphsService.readOwnRootModules` | 2 | `ConfigurationService.loadConfiguration`, `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:210` |
| `SideGraphsService.readWorkspace` | 2 | `RunContextService.readWorkspace`, `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:241` |
| `ModuleGraphService.addNode` | 1 | `ModuleGraphService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:47` |
| `ModuleGraphService.sortNames` | 1 | `ModuleGraphService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:103` |
| `ModuleGraphService.toSorted(…)` | 1 | `ModuleGraphService.compareNodes` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:119` |
| `ModuleGraphService.toSorted(…)` | 1 | `ModuleGraphService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:128` |
| `ModuleGraphService.findAmbientModules` | 1 | `ModuleGraphService.identifyImport` | `projects/ic-suite/codependix/codependix-core/src/modules/module-graph/module-graph.service.ts:147` |
| `NeighborhoodService.toSorted(…)` | 1 | `NeighborhoodService.compareEdges` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:70` |
| `NeighborhoodService.map(…)` | 1 | `NeighborhoodService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:146` |
| `NeighborhoodService.sortNames` | 1 | `NeighborhoodService.toSorted(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/neighborhood/neighborhood.service.ts:197` |
| `ProjectFilesService.walk` | 1 | `ProjectFilesService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:28` |
| `ProjectFilesService.flatMap(…)` | 1 | `ProjectFilesService.walk` | `projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:30` |
| `ProjectFilesService.map(…)` | 1 | `ProjectFilesService.relative` | `projects/ic-suite/codependix/codependix-core/src/modules/project-files/project-files.service.ts:73` |
| `NestjsProjectService.map(…)` | 1 | `classOf` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:103` |
| `NestjsProjectService.findModuleFiles` | 1 | `ProjectFilesService.listFiles` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:116` |
| `NestjsProjectService.loadRootModule` | 1 | `NestjsProjectService.importModuleFile` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:149` |
| `NestjsProjectService.filter(…)` | 1 | `NestjsProjectService.isNestjsProject` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:192` |
| `NestjsProjectService.map(…)` | 1 | `NestjsProjectService.describeProject` | `projects/ic-suite/codependix/codependix-core/src/modules/nestjs-project/nestjs-project.service.ts:193` |
| `PythonProjectService.filter(…)` | 1 | `PythonProjectService.isPythonProject` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:39` |
| `PythonProjectService.listSourceFileNames` | 1 | `ProjectFilesService.listFiles` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-project/python-project.service.ts:53` |
| `PythonImportGraphService.resolveSpecifierPath` | 1 | `PythonImportGraphService.ascendDirectories` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:57` |
| `PythonImportGraphService.map(…)` | 1 | `PythonImportGraphService.resolveSpecifierPath` | `projects/ic-suite/codependix/codependix-core/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:96` |
| `PythonService.buildGraph` | 1 | `PythonImportGraphService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/python/python.service.ts:34` |
| `PythonService.discoverProjects` | 1 | `PythonProjectService.discoverProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/python/python.service.ts:42` |
| `BoundaryCyclesService.recordCycle` | 1 | `BoundaryCyclesService.buildCycleKey` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:93` |
| `BoundaryCyclesService.walk` | 1 | `BoundaryCyclesService.recordCycle` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-cycles/boundary-cycles.service.ts:111` |
| `BoundarySelectorService.matchesGlobs` | 1 | `BoundarySelectorService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:28` |
| `BoundarySelectorService.matches` | 1 | `BoundarySelectorService.matchesGlobs` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:56` |
| `BoundarySelectorService.filter(…)` | 1 | `BoundarySelectorService.matches` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-selector/boundary-selector.service.ts:82` |
| `BoundariesService.map(…)` | 1 | `BoundariesService.resolveNode` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:103` |
| `BoundariesService.indexNodes` | 1 | `BoundariesService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:181` |
| `BoundariesService.evaluate` | 1 | `BoundariesService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/boundaries.service.ts:214` |
| `TypescriptProjectService.filter(…)` | 1 | `TypescriptProjectService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:75` |
| `TypescriptProjectService.map(…)` | 1 | `TypescriptProjectService.describeProject` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:110` |
| `TypescriptImportGraphService.findTargets` | 1 | `TypescriptImportGraphService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:35` |
| `TypescriptImportGraphService.flatMap(…)` | 1 | `TypescriptImportGraphService.resolveImportTarget` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:45` |
| `TypescriptImportGraphService.resolveImportTarget` | 1 | `TypescriptProjectService.toRealPath` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:62` |
| `TypescriptImportGraphService.resolveOwnedFileNames` | 1 | `TypescriptImportGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:82` |
| `TypescriptImportGraphService.map(…)` | 1 | `TypescriptProjectService.toRealPath` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:88` |
| `TypescriptImportGraphService.findTargets` | 1 | `TypescriptImportGraphService.findTargets` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:99` |
| `TypescriptService.buildGraph` | 1 | `TypescriptImportGraphService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:38` |
| `TypescriptService.buildProgram` | 1 | `TypescriptProjectService.buildProgram` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:43` |
| `TypescriptService.discoverProjects` | 1 | `TypescriptProjectService.discoverProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/typescript/typescript.service.ts:51` |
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
| `MeasurementService.readOnce(…)` | 1 | `MeasurementService.buildModuleGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:98` |
| `MeasurementService.readOnce(…)` | 1 | `NeighborhoodService.buildNeighborhood` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:117` |
| `MeasurementService.readOnce(…)` | 1 | `PythonService.buildGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:135` |
| `MeasurementService.readOnce(…)` | 1 | `WorkspaceGraphService.buildWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/measurement/measurement.service.ts:201` |
| `BoundaryFailureService.readFramePath` | 1 | `BoundaryFailureService.readFrameLocation` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:81` |
| `BoundaryFailureService.collect` | 1 | `BoundaryFailureService.resolveOwnerProject` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-failure/boundary-failure.service.ts:136` |
| `emptySelectionError` | 1 | `InputError.constructor` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.constants.ts:12` |
| `BoundaryGraphService.buildFileImportsGraph` | 1 | `BoundaryGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:31` |
| `BoundaryGraphService.buildNestjsGraph` | 1 | `BoundaryGraphService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:53` |
| `BoundaryGraphService.map(…)` | 1 | `describeRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/modules/boundary-graph/boundary-graph.service.ts:83` |
| `BoundaryCheckService.map(…)` | 1 | `BoundaryCheckService.some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:68` |
| `BoundaryCheckService.buildGraph` | 1 | `BoundaryGraphService.buildFileImportsGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:94` |
| `BoundaryCheckService.buildGraph` | 1 | `BoundaryGraphService.buildNestjsGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/boundaries/modules/boundary-check/boundary-check.service.ts:119` |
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
| `isolateNxEnvironment` | 1 | `filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:43` |
| `isNamed` | 1 | `some(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:86` |
| `filter(…)` | 1 | `isNamed` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:90` |
| `flatMap(…)` | 1 | `filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.constants.ts:96` |
| `BranchComparisonService.environmentFor` | 1 | `isolateNxEnvironment` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:81` |
| `BranchComparisonService.findOwnConfiguration` | 1 | `BranchComparisonService.find(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:109` |
| `BranchComparisonService.map(…)` | 1 | `ProjectMovesService.findFolderBefore` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service.ts:160` |
| `RunContextService.loadConfiguration` | 1 | `ConfigurationService.loadConfiguration` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:53` |
| `RunContextService.loadProjectConfigurations` | 1 | `RunContextService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:73` |
| `RunContextService.map(…)` | 1 | `ConfigurationService.loadProjectConfiguration` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:79` |
| `RunContextService.resolveEnabledGraphTypes` | 1 | `RunContextService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:121` |
| `RunContextService.selectProjects` | 1 | `RunContextService.filter(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:173` |
| `RunContextService.findUnmatchedSelection` | 1 | `RunContextService.matchSelection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:238` |
| `RunContextService.map(…)` | 1 | `RunContextService.selectProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:252` |
| `ProjectGraphsService.render` | 1 | `MermaidService.renderTypescriptImportGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:133` |
| `ProjectGraphsService.render` | 1 | `MermaidService.renderModuleGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:155` |
| `ProjectGraphsService.render` | 1 | `MermaidService.renderNeighborhood` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:171` |
| `ProjectGraphsService.render` | 1 | `MermaidService.renderPythonImportGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:187` |
| `WorkspaceGraphsService.exportFileImportsWorkspaceGraph` | 1 | `WorkspaceGraphsService.exportWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:99` |
| `WorkspaceGraphsService.measure` | 1 | `MeasurementService.measureFileImports` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:105` |
| `WorkspaceGraphsService.render` | 1 | `MermaidService.renderFileImportsWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:110` |
| `WorkspaceGraphsService.exportNestjsModulesWorkspaceGraph` | 1 | `WorkspaceGraphsService.exportWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:117` |
| `WorkspaceGraphsService.measure` | 1 | `MeasurementService.measureNestjsModules` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:123` |
| `WorkspaceGraphsService.render` | 1 | `MermaidService.renderNestjsModulesWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:128` |
| `WorkspaceGraphsService.exportNxWorkspaceGraph` | 1 | `WorkspaceGraphsService.exportWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:135` |
| `WorkspaceGraphsService.measure` | 1 | `MeasurementService.measureNxProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:141` |
| `WorkspaceGraphsService.render` | 1 | `MermaidService.renderWorkspaceGraph` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/workspace-graphs/workspace-graphs.service.ts:146` |
| `GraphRunService.collectWorkspaceOutcome` | 1 | `describeProjectFailure` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:77` |
| `GraphRunService.exportPythonImportGraphs` | 1 | `ProjectGraphsService.exportPythonImportsProjects` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:174` |
| `RunService.buildBoundaryReport` | 1 | `RunService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:67` |
| `RunService.guardRefusal` | 1 | `RunService.readRejection` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:88` |
| `RunService.guardRefusal(…)` | 1 | `RunService.resolveContext` | `projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:212` |
| `map(…)` | 1 | `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.constants.ts:24` |
| `map(…)` | 1 | `describeError` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.constants.ts:35` |
| `ModuleImportsService.filter(…)` | 1 | `ModuleImportsService.touches` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:71` |
| `ModuleImportsService.filter(…)` | 1 | `ModuleImportsService.touches` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:86` |
| `ModuleImportsService.flatMap(…)` | 1 | `ModuleImportsService.flatMap(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/modules/module-imports/module-imports.service.ts:136` |
| `SideGraphsService.flatMap(…)` | 1 | `SideGraphsService.collectProjectImports` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:75` |
| `SideGraphsService.map(…)` | 1 | `nodeOfProject` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:86` |
| `SideGraphsService.map(…)` | 1 | `SideGraphsService.node` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:105` |
| `SideGraphsService.map(…)` | 1 | `identifyNode` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:121` |
| `SideGraphsService.flatMap(…)` | 1 | `SideGraphsService.find(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:172` |
| `SideGraphsService.find(…)` | 1 | `SideGraphsService.isHeld` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:173` |
| `SideGraphsService.filter(…)` | 1 | `describeRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:190` |
| `SideGraphsService.map(…)` | 1 | `SideGraphsService.map(…)` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:273` |
| `SideGraphsService.map(…)` | 1 | `describeRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:275` |
| `SideGraphsService.map(…)` | 1 | `describeRoot` | `projects/ic-suite/codependix/codependix-core/src/modules/run/modules/comparison/modules/side-measurement/modules/side-graphs/side-graphs.service.ts:294` |

</details>
<!-- callidescope:end -->
