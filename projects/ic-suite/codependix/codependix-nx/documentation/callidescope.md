<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codependix/codependix-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 98 |
| Files | 28 |
| Calls traced | 122 |
| Call stacks | 3 |
| Deepest stack | 15 |
| Stacks through recursion | 0 |
| Unfollowable calls | 8 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 15 |
| `maximumCallableBreadth` | 5 |

### Call stacks (depth)

**1. `gateBatchExecutor`** — depth ≥ 15 · orphan-root

```text
🚀 gateBatchExecutor(…): Promise<Record<string, GateVerdict>> [projects/ic-suite/codependix/codependix-nx/src/executors/gate/batch-executor.ts:31]
   ↳ Judges every batched gate task from as few runs as possible, all in this process.
  └─> RunService.mapWorkspace(options: MapCommandOptions, workingDirectory: string): Promise<MapRun> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:227]
     ↳ Runs what the command line asked for. A refusal is the `rejection`; a fault is the `failure`.
    └─> RunService.mapMode(…): Promise<void> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:111]
       ↳ Runs a resolved mode's passes into `run`, then writes the combined output: every active graph's data, plus the boundary…
      └─> GraphRunService.exportGraphs(context: GraphRunContext): Promise<MapRunResult> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:122]
         ↳ Runs every configured graph export. Every pass is attempted, since the graph types are independent.
        └─> GraphRunService.exportNxGraphs(context: GraphRunContext): GraphTypePassOutcome [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:212]
           ↳ Builds and delivers every configured Nx graph export — each included project's Neighborhood, from…
          └─> ProjectGraphsService.exportNxProjectsGraphs(…): GraphRunOutcome [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:284]
             ↳ Renders and delivers every included project's own Nx Neighborhood.
            └─> ProjectGraphsService.exportNxProject(…): ProjectRunResult [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:156]
               ↳ Renders and delivers one project's Nx Neighborhood.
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

**2. `gateExecutor`** — depth ≥ 15 · orphan-root

```text
🚀 gateExecutor(options: GateOptions, context: ExecutorContext): Promise<{ success: boolean; }> [projects/ic-suite/codependix/codependix-nx/src/executors/gate/executor.ts:15]
   ↳ Fails a project's task when a boundary finding is charged to that project.
  └─> RunService.mapWorkspace(options: MapCommandOptions, workingDirectory: string): Promise<MapRun> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:227]
     ↳ Runs what the command line asked for. A refusal is the `rejection`; a fault is the `failure`.
    └─> RunService.mapMode(…): Promise<void> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:111]
       ↳ Runs a resolved mode's passes into `run`, then writes the combined output: every active graph's data, plus the boundary…
      └─> GraphRunService.exportGraphs(context: GraphRunContext): Promise<MapRunResult> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:122]
         ↳ Runs every configured graph export. Every pass is attempted, since the graph types are independent.
        └─> GraphRunService.exportNxGraphs(context: GraphRunContext): GraphTypePassOutcome [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/graph-run.service.ts:212]
           ↳ Builds and delivers every configured Nx graph export — each included project's Neighborhood, from…
          └─> ProjectGraphsService.exportNxProjectsGraphs(…): GraphRunOutcome [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:284]
             ↳ Renders and delivers every included project's own Nx Neighborhood.
            └─> ProjectGraphsService.exportNxProject(…): ProjectRunResult [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/graph-run/modules/project-graphs/project-graphs.service.ts:156]
               ↳ Renders and delivers one project's Nx Neighborhood.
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

**3. `anonymous`** — depth ≥ 8 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/codependix/codependix-nx/src/index.ts:31]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Map<string, InferredTargets> [projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:112]
     ↳ Builds the gate for every project Nx matched, keyed by project root.
    └─> PluginService.resolveCacheInputs(…): InferredInput[] [projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:64]
       ↳ Uses caller-supplied cache inputs, or resolves them from the workspace.
      └─> ToolInputsService.resolveToolInputs(args: ResolveToolInputsArguments): InferredInput[] [projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:213]
         ↳ Cache inputs tying a gate to the analysis it runs.
        └─> ToolInputsService.resolveWorkspaceInputs(…): InferredInput[] [projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:138]
           ↳ Globs over the sources and manifest of the analysis and of every workspace package it reaches, sorted so the cache key…
          └─> ToolInputsService.collectWorkspacePackages(coreDirectory: string): WorkspacePackages [projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:37]
             ↳ Collects a workspace package and every workspace package it reaches. One that cannot be resolved is skipped alone.
            └─> ToolInputsService.readDependencies(directory: string): [string, unknown][] [projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:200]
               ↳ Every dependency a package's manifest declares, in either map.
              └─> ToolInputsService.readManifest(directory: string): Record<string, unknown> [projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:102]
                 ↳ Reads a package directory's manifest, or an empty one when it is missing or unparsable.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ToolInputsService.resolveToolInputs` | 5 | `ToolInputsService.locatePackage`, `ToolInputsService.warnUnresolved`, `ToolInputsService.isInsideWorkspace`, `ToolInputsService.resolveWorkspaceInputs`, `ToolInputsService.resolveExternalInputs` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:213` |
| `PluginService.resolvePluginOptions` | 5 | `PluginService.toRecord`, `ConfigurationService.requireConfigurationPath`, `PluginService.readString`, `ConfigurationService.requireProjectConfigurationPath`, `ConfigurationService.requireProjectTsconfigPath` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:163` |
| `BatchService.settleShared` | 5 | `BatchService.map(…)`, `GateService.describeFindings`, `BatchService.map(…)`, `BatchService.every(…)`, `BatchService.failAll` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:145` |

<details>
<summary>42 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `BatchService.settleRun` | 5 | `GateService.judgeRun`, `BatchService.map(…)`, `GateService.reviewRun`, `BatchService.failAll`, `BatchService.settleShared` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:218` |
| `gateBatchExecutor` | 5 | `openRunContext`, `planBatch`, `BatchService.settleRun`, `RunService.mapWorkspace`, `printFailures` | `projects/ic-suite/codependix/codependix-nx/src/executors/gate/batch-executor.ts:31` |
| `ToolInputsService.collectWorkspacePackages` | 4 | `ToolInputsService.map(…)`, `ToolInputsService.filter(…)`, `ToolInputsService.readDependencies`, `ToolInputsService.locatePackage` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:37` |
| `TsconfigInputsService.followExtendsChain` | 4 | `TsconfigInputsService.readRegistryDependencies`, `TsconfigInputsService.readExtends`, `TsconfigInputsService.resolveExtendedBase`, `TsconfigInputsService.warnSkipped` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:50` |
| `TsconfigInputsService.resolveExtendedBase` | 4 | `TsconfigInputsService.resolvePathBase`, `TsconfigInputsService.resolvePackageBase`, `ToolInputsService.isInsideWorkspace`, `TsconfigInputsService.readInstalledPackageName` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:155` |
| `PluginService.inferTargets` | 4 | `PluginService.resolvePluginOptions`, `PluginService.resolveCacheInputs`, `PluginService.map(…)`, `PluginService.selectProjectRoots` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:112` |
| `PluginService.readRegisteredOptions` | 4 | `PluginService.toRecord`, `PluginService.isUnknownArray`, `PluginService.find(…)`, `PluginService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:144` |
| `GateService.prepareRun` | 4 | `GateService.resolveSelection`, `GateService.judgesOwnProject`, `GateService.buildRunOptions`, `GateService.resolveConfigurationPath` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:168` |
| `GateService.resolveConfigurationPath` | 4 | `ConfigurationService.requireConfigurationPath`, `PluginService.resolvePluginOptions`, `PluginService.readRegisteredOptions`, `GateService.readNxConfiguration` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:190` |
| `BatchService.place` | 4 | `GateService.resolveSelection`, `GateService.judgesOwnProject`, `GateService.buildRunOptions`, `BatchService.describeError` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:82` |
| `gateExecutor` | 4 | `openRunContext`, `GateService.judgeRun`, `RunService.mapWorkspace`, `GateService.prepareRun` | `projects/ic-suite/codependix/codependix-nx/src/executors/gate/executor.ts:15` |
| `ToolInputsService.resolveExternalInputs` | 3 | `ToolInputsService.filter(…)`, `ToolInputsService.map(…)`, `ToolInputsService.readDependencies` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:124` |
| `ToolInputsService.resolveWorkspaceInputs` | 3 | `ToolInputsService.collectWorkspacePackages`, `ToolInputsService.warnUnresolved`, `ToolInputsService.flatMap(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:138` |
| `TsconfigInputsService.readRegistryDependencies` | 3 | `TsconfigInputsService.map(…)`, `TsconfigInputsService.filter(…)`, `ToolInputsService.readDependencies` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:137` |
| `PluginService.selectProjectRoots` | 3 | `PluginService.filter(…)`, `PluginService.map(…)`, `PluginService.filter(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:88` |
| `GateService.readNameList` | 3 | `GateService.filter(…)`, `GateService.map(…)`, `GateService.flatMap(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:57` |
| `GateService.describeFindings` | 3 | `GateService.some(…)`, `BoundaryOutcomeReportService.renderFailures`, `GateService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:101` |
| `GateService.judgeRun` | 3 | `GateService.reviewRun`, `GateService.describeFindings`, `GateService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:127` |
| `anonymous` | 3 | `resolvePluginService`, `PluginService.inferTargets`, `flatMap(…)` | `projects/ic-suite/codependix/codependix-nx/src/index.ts:31` |
| `ToolInputsService.readDependencies` | 2 | `ToolInputsService.readManifest`, `ToolInputsService.toRecord` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:200` |
| `TsconfigInputsService.resolveTsconfigInputs` | 2 | `TsconfigInputsService.followExtendsChain`, `TsconfigInputsService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:255` |
| `PluginService.resolveCacheInputs` | 2 | `ToolInputsService.resolveToolInputs`, `TsconfigInputsService.resolveTsconfigInputs` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:64` |
| `BatchService.chargedTo` | 2 | `BatchService.filter(…)`, `BatchService.filter(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:37` |
| `BatchService.judgeOwn` | 2 | `BatchService.chargedTo`, `GateService.describeFindings` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:62` |
| `BatchService.planRuns` | 2 | `BatchService.place`, `BatchService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:180` |
| `BatchService.map(…)` | 2 | `GateService.buildRunOptions`, `BatchService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:198` |
| `planBatch` | 2 | `resolveTask`, `BatchService.planRuns` | `projects/ic-suite/codependix/codependix-nx/src/executors/gate/batch-executor.ts:73` |
| `resolveTask` | 2 | `GateService.resolveConfigurationPath`, `BatchService.describeError` | `projects/ic-suite/codependix/codependix-nx/src/executors/gate/batch-executor.ts:125` |
| `ToolInputsService.locatePackage` | 1 | `ToolInputsService.readManifest` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:75` |
| `ToolInputsService.flatMap(…)` | 1 | `ToolInputsService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts:153` |
| `TsconfigInputsService.readExtends` | 1 | `TsconfigInputsService.filter(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:93` |
| `TsconfigInputsService.filter(…)` | 1 | `TsconfigInputsService.some(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:142` |
| `TsconfigInputsService.resolvePackageBase` | 1 | `TsconfigInputsService.flatMap(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:196` |
| `TsconfigInputsService.warnSkipped` | 1 | `TsconfigInputsService.describeSkippedBase` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts:237` |
| `PluginService.map(…)` | 1 | `PluginService.toRecord` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin.service.ts:152` |
| `GateService.map(…)` | 1 | `BoundaryReportService.renderViolation` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:113` |
| `GateService.resolveSelection` | 1 | `GateService.readNameList` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate.service.ts:212` |
| `BatchService.failAll` | 1 | `BatchService.map(…)` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:52` |
| `BatchService.map(…)` | 1 | `BatchService.judgeOwn` | `projects/ic-suite/codependix/codependix-nx/src/modules/batch/batch.service.ts:151` |
| `registerTranspiler` | 1 | `resolveState` | `projects/ic-suite/codependix/codependix-nx/src/modules/gate/gate-transpiler.utilities.ts:18` |
| `openRunContext` | 1 | `registerTranspiler` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin-context.utilities.ts:22` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/codependix/codependix-nx/src/modules/plugin/plugin-context.utilities.ts:48` |

</details>
<!-- callidescope:end -->
