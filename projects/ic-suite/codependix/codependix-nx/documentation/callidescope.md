<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codependix/codependix-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 119 |
| Files | 37 |
| Calls traced | 158 |
| Call stacks | 4 |
| Deepest stack | 15 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 15 |
| `maximumCallableBreadth` | 5 |

### Call stacks (depth)

**1. `compareExecutor`** — depth ≥ 15 · exported

```text
🚀 compareExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/codependix/codependix-nx/src/executors/compare/executor.ts:12]
   ↳ Reports how the dependencies changed since a base ref, of one project or of every affected one.
  └─> CompareTaskService.runExecutor(args: CompareTaskArguments): Promise<void> [projects/ic-suite/codependix/codependix-nx/src/modules/compare-task/compare-task.service.ts:125]
     ↳ Publishes what one run compares, or that there is nothing to.
    └─> CompareTaskService.compareAndDeliver(…): Promise<void> [projects/ic-suite/codependix/codependix-nx/src/modules/compare-task/compare-task.service.ts:40]
       ↳ Compares the selection and delivers its report.
      └─> ComparisonReportService.render(…): string | undefined [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:467]
         ↳ A comparison as markdown, never longer than asked: empty when nothing changed, and `undefined` when a limit leaves no…
        └─> ComparisonReportService.listRows(comparison: CodependixComparison): ComparisonRow[] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:311]
           ↳ Every row a report can show, the ones that matter most first.
          └─> ComparisonReportService.listCycles(comparison: CodependixComparison): ComparisonRow[] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:206]
             ↳ Every cycle that is new, then changed, then gone.
            └─> ComparisonReportService.listNewOrGoneCycles(kind: "created" | "deleted", word: string): ComparisonRow[] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:218]
              └─> ComparisonReportService.flatMap(…)(…): ComparisonRow[] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:222]
                └─> ComparisonReportService.map(…)(members: readonly MeasuredNode[]): ComparisonRow [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:223]
                  └─> ComparisonReportService.formatMembers(members: readonly MeasuredNode[]): string[] [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:212]
                    └─> ComparisonReportService.map(…)(member: MeasuredNode): string [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:213]
                      └─> ComparisonReportService.formatNode(node: MeasuredNode, { own, projectFiles, repeated }: NamingContext): string [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:173]
                         ↳ A node by its name, with its project unless that is its section's, and its file if need be.
                        └─> ComparisonReportService.map(…)(place: string): string [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:188]
                          └─> ComparisonReportService.formatName(name: string): string [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:160]
                             ↳ A name as HTML code, holding nothing markdown or HTML would read.
                            └─> ComparisonReportService.replaceAll(…)(character: string): string [projects/ic-suite/codependix/codependix-output/src/modules/reporting/modules/comparison-report/comparison-report.service.ts:163]
```

**2. `measureBatchExecutor`** — depth ≥ 15 · exported

```text
🚀 measureBatchExecutor(…): Promise<Record<string, GateVerdict>> [projects/ic-suite/codependix/codependix-nx/src/executors/measure/batch-executor.ts:32]
   ↳ Judges every batched measure task from as few runs as possible, all in this process.
  └─> RunService.measureWorkspace(options: MeasureCommandOptions, workingDirectory: string): Promise<MeasureRun> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:228]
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

**3. `measureExecutor`** — depth ≥ 15 · exported

```text
🚀 measureExecutor(options: GateOptions, context: ExecutorContext): Promise<{ success: boolean; }> [projects/ic-suite/codependix/codependix-nx/src/executors/measure/executor.ts:14]
   ↳ Fails a project's task for a boundary finding charged to it, else notes it. A `write` publishes.
  └─> RunService.measureWorkspace(options: MeasureCommandOptions, workingDirectory: string): Promise<MeasureRun> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:228]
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

<details>
<summary>1 more call stacks</summary>

**4. `anonymous`** — depth ≥ 10 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/codependix/codependix-nx/src/index.ts:20]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:166]
     ↳ Builds the targets of every project but the root's, and of the workspace's, keyed by root.
    └─> PluginService.listConfigurationInputs(…): ReadonlyMap<string, ConfigurationInputs> [projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:60]
       ↳ What each project's targets read their rules from, warning when git cannot say what it ignores.
      └─> ConfigurationInputsService.list(…): ListedConfigurationInputs<Project> [projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:34]
         ↳ Each project's configurations and every file they import, however far.
        └─> ConfigurationInputsService.map(…)(…): { project: Project; sources: (TaskOutput | undefined)[]; } [projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:38]
          └─> ConfigurationInputsService.flatMap(…)(this: undefined, file: string): string[] [projects/common/processes/src/modules/nx/modules/configuration-inputs/configuration-inputs.service.ts:42]
            └─> ConfigurationSourcesService.list(configurationPath: string): string[] [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:59]
               ↳ The configuration and every file it imports, however far, by absolute path.
              └─> ConfigurationSourcesService.readImports(file: string): string[] [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:32]
                 ↳ The files one file imports, leaving out types and installed packages.
                └─> ConfigurationSourcesService.flatMap(…)(this: undefined, { groups }: RegExpExecArray): string[] [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:37]
                  └─> ConfigurationSourcesService.filter(…)(real: string): boolean [projects/common/processes/src/modules/nx/modules/configuration-sources/configuration-sources.service.ts:50]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ToolInputsService.resolveToolInputs` | 5 | `ToolInputsService.locatePackage`, `ToolInputsService.warnUnresolved`, `ToolInputsService.isInsideWorkspace`, `ToolInputsService.resolveWorkspaceInputs`, `ToolInputsService.resolveExternalInputs` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:213` |
| `PluginService.inferTargets` | 5 | `PluginService.resolvePluginOptions`, `PluginService.resolveCacheInputs`, `PluginService.selectProjects`, `PluginService.listConfigurationInputs`, `PluginService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:166` |
| `PluginService.resolvePluginOptions` | 5 | `PluginService.toCurrentRecord`, `ConfigurationService.requireConfigurationPath`, `PluginService.readString`, `ConfigurationService.requireProjectConfigurationPath`, `ConfigurationService.requireProjectTsconfigPath` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:221` |

<details>
<summary>57 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `BatchService.settleShared` | 5 | `BatchService.map(…)`, `GateService.describeFindings`, `BatchService.map(…)`, `BatchService.every(…)`, `BatchService.failAll` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:155` |
| `BatchService.settleRun` | 5 | `GateService.judgeRun`, `BatchService.map(…)`, `GateService.reviewRun`, `BatchService.failAll`, `BatchService.settleShared` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:229` |
| `measureBatchExecutor` | 5 | `openRunContext`, `planBatch`, `BatchService.settleRun`, `RunService.measureWorkspace`, `printOutput` | `projects/ic-suite/codependix/codependix-nx/src/executors/measure/batch-executor.ts:32` |
| `ToolInputsService.collectWorkspacePackages` | 4 | `ToolInputsService.map(…)`, `ToolInputsService.filter(…)`, `ToolInputsService.readDependencies`, `ToolInputsService.locatePackage` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:37` |
| `TsconfigInputsService.followExtendsChain` | 4 | `TsconfigInputsService.readRegistryDependencies`, `TsconfigInputsService.readExtends`, `TsconfigInputsService.resolveExtendedBase`, `TsconfigInputsService.warnSkipped` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:50` |
| `TsconfigInputsService.resolveExtendedBase` | 4 | `TsconfigInputsService.resolvePathBase`, `TsconfigInputsService.resolvePackageBase`, `ToolInputsService.isInsideWorkspace`, `TsconfigInputsService.readInstalledPackageName` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:155` |
| `GateService.judgeRun` | 4 | `GateService.judgeWrite`, `GateService.reviewRun`, `GateService.noteUnmatched`, `GateService.judgeOutcome` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:179` |
| `GateService.noteUnjudged` | 4 | `GateService.map(…)`, `GateService.filter(…)`, `GateService.map(…)`, `GateService.filter(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:210` |
| `GateService.prepareRun` | 4 | `GateService.resolveSelection`, `GateService.judgesOwnProject`, `GateService.buildRunOptions`, `PluginService.resolveConfigurationPath` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:247` |
| `BatchService.place` | 4 | `GateService.resolveSelection`, `GateService.judgesOwnProject`, `GateService.buildRunOptions`, `BatchService.describeError` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:90` |
| `AffectedProjectsService.list` | 4 | `FileChangesService.list`, `NxService.listAffected`, `AffectedProjectsService.map(…)`, `AffectedProjectsService.flatMap(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/compare-task/modules/affected-projects/affected-projects.service.ts:35` |
| `CompareTaskService.compareAndDeliver` | 4 | `CompareTaskService.compareSelection`, `ComparisonDeliveryService.deliverNothing`, `ComparisonDeliveryService.deliver`, `ComparisonReportService.render` | `projects/ic-suite/codependix/codependix-nx/src/modules/compare-task/compare-task.service.ts:40` |
| `CompareTaskService.runExecutor` | 4 | `ComparisonDeliveryService.readDestination`, `CompareTaskService.selectComparison`, `ComparisonDeliveryService.deliverNothing`, `CompareTaskService.compareAndDeliver` | `projects/ic-suite/codependix/codependix-nx/src/modules/compare-task/compare-task.service.ts:125` |
| `measureExecutor` | 4 | `openRunContext`, `GateService.judgeRun`, `RunService.measureWorkspace`, `GateService.prepareRun` | `projects/ic-suite/codependix/codependix-nx/src/executors/measure/executor.ts:14` |
| `TargetsService.readGraphFiles` | 3 | `ConfigurationService.loadProjectConfiguration`, `ConfigurationService.listProjectOutputPaths`, `TargetsService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/targets/targets.service.ts:47` |
| `TargetsService.buildTargets` | 3 | `TargetsService.readGraphFiles`, `TargetsService.buildInputs`, `TargetsService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/targets/targets.service.ts:84` |
| `ToolInputsService.resolveExternalInputs` | 3 | `ToolInputsService.filter(…)`, `ToolInputsService.map(…)`, `ToolInputsService.readDependencies` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:124` |
| `ToolInputsService.resolveWorkspaceInputs` | 3 | `ToolInputsService.collectWorkspacePackages`, `ToolInputsService.warnUnresolved`, `ToolInputsService.flatMap(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:138` |
| `TsconfigInputsService.readRegistryDependencies` | 3 | `TsconfigInputsService.map(…)`, `TsconfigInputsService.filter(…)`, `ToolInputsService.readDependencies` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:137` |
| `PluginService.selectProjects` | 3 | `WorkspaceProjectService.find`, `PluginService.filter(…)`, `WorkspaceProjectService.findProjects` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:125` |
| `GateService.judgeOutcome` | 3 | `GateService.map(…)`, `GateService.noteUnjudged`, `GateService.describeFindings` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:71` |
| `GateService.readNameList` | 3 | `GateService.filter(…)`, `GateService.map(…)`, `GateService.flatMap(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:125` |
| `GateService.describeFindings` | 3 | `GateService.some(…)`, `BoundaryOutcomeReportService.renderFailures`, `GateService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:154` |
| `BatchService.judgeOwn` | 3 | `BatchService.chargedTo`, `GateService.noteUnjudged`, `GateService.describeFindings` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:65` |
| `anonymous` | 3 | `resolvePluginService`, `PluginService.inferTargets`, `flatMap(…)` | `projects/ic-suite/codependix/codependix-nx/src/index.ts:20` |
| `ToolInputsService.readDependencies` | 2 | `ToolInputsService.readManifest`, `ToolInputsService.toRecord` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:200` |
| `TsconfigInputsService.resolveTsconfigInputs` | 2 | `TsconfigInputsService.followExtendsChain`, `TsconfigInputsService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:255` |
| `PluginService.listConfigurationInputs` | 2 | `ConfigurationInputsService.list`, `PluginService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:60` |
| `PluginService.resolveCacheInputs` | 2 | `ToolInputsService.resolveToolInputs`, `TsconfigInputsService.resolveTsconfigInputs` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:104` |
| `PluginService.toCurrentRecord` | 2 | `PluginService.toRecord`, `OptionRenamedError.constructor` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:148` |
| `GateService.judgeWrite` | 2 | `GateService.describeProblem`, `GateService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:85` |
| `BatchService.chargedTo` | 2 | `BatchService.filter(…)`, `BatchService.filter(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:40` |
| `BatchService.planRuns` | 2 | `BatchService.place`, `BatchService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:190` |
| `BatchService.map(…)` | 2 | `GateService.buildRunOptions`, `BatchService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:208` |
| `CompareTaskService.selectComparison` | 2 | `PluginService.resolveConfigurationPath`, `AffectedProjectsService.list` | `projects/ic-suite/codependix/codependix-nx/src/modules/compare-task/compare-task.service.ts:82` |
| `compareExecutor` | 2 | `openRunContext`, `CompareTaskService.runExecutor` | `projects/ic-suite/codependix/codependix-nx/src/executors/compare/executor.ts:12` |
| `planBatch` | 2 | `resolveTask`, `BatchService.planRuns` | `projects/ic-suite/codependix/codependix-nx/src/executors/measure/batch-executor.ts:75` |
| `resolveTask` | 2 | `PluginService.resolveConfigurationPath`, `BatchService.describeError` | `projects/ic-suite/codependix/codependix-nx/src/executors/measure/batch-executor.ts:127` |
| `ToolInputsService.locatePackage` | 1 | `ToolInputsService.readManifest` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:75` |
| `ToolInputsService.flatMap(…)` | 1 | `ToolInputsService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:153` |
| `TsconfigInputsService.readExtends` | 1 | `TsconfigInputsService.filter(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:93` |
| `TsconfigInputsService.filter(…)` | 1 | `TsconfigInputsService.some(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:142` |
| `TsconfigInputsService.resolvePackageBase` | 1 | `TsconfigInputsService.flatMap(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:196` |
| `TsconfigInputsService.warnSkipped` | 1 | `TsconfigInputsService.describeSkippedBase` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:237` |
| `PluginService.map(…)` | 1 | `TargetsService.buildTargets` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:191` |
| `PluginService.resolveConfigurationPath` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:210` |
| `GateService.map(…)` | 1 | `BoundaryReportService.renderViolation` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:166` |
| `GateService.holds` | 1 | `GateService.some(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:215` |
| `GateService.filter(…)` | 1 | `GateService.holds` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:219` |
| `GateService.filter(…)` | 1 | `GateService.holds` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:224` |
| `GateService.resolveSelection` | 1 | `GateService.readNameList` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:268` |
| `GateService.reviewRun` | 1 | `GateService.describeProblem` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:295` |
| `BatchService.failAll` | 1 | `BatchService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:55` |
| `BatchService.map(…)` | 1 | `BatchService.judgeOwn` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:161` |
| `CompareTaskService.compareSelection` | 1 | `BranchComparisonService.compareReferences` | `projects/ic-suite/codependix/codependix-nx/src/modules/compare-task/compare-task.service.ts:62` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin-context.utilities.ts:31` |
| `resolvePluginContext` | 1 | `openRunContext` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin-context.utilities.ts:43` |

</details>
<!-- callidescope:end -->
