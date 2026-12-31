<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codependix/codependix-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 54 |
| Files | 19 |
| Calls traced | 38 |
| Call stacks | 23 |
| Deepest stack | 15 |
| Stacks through recursion | 0 |
| Unfollowable calls | 4 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 15 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `MeasureCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 MeasureCommand.run(passedParameters: string[], options?: MeasureCommandOptions): Promise<void> [projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:304]
   ↳ Runs what the command line asked for in the working directory, then logs what it found.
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

**2. `PathCommand.run`** — depth ≥ 14 · decorated-method

```text
🚀 PathCommand.run(passedParameters: string[], options?: PathCommandOptions): Promise<void> [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:175]
   ↳ Runs the path query in the working directory, then prints its report or logs why it could not.
  └─> RunService.findPath(…): Promise<PathRun> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:185]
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

**3. `CompareCommand.run`** — depth ≥ 13 · decorated-method

```text
🚀 CompareCommand.run(passedParameters: string[], options: CompareCommandOptions): Promise<void> [projects/ic-suite/codependix/codependix-cli/src/modules/compare/compare.command.ts:122]
   ↳ Compares the two refs, then prints the report or writes it.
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

<details>
<summary>20 more call stacks</summary>

**4. `MeasureCommand.parseDirectory`** — depth 4 · decorated-method

```text
🚀 MeasureCommand.parseDirectory(value: string | undefined): string [projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:131]
   ↳ Parses the directory whose Nx workspace this run reads.
  └─> ConfigurationService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:315]
     ↳ Parses a path option that falls back to the working directory.
    └─> InputService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:53]
       ↳ Parses a path option, defaulting to the working directory.
      └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
         ↳ Trims an optional string option, treating blank as absent.
```

**5. `MeasureCommand.parseExclude`** — depth 4 · decorated-method

```text
🚀 MeasureCommand.parseExclude(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:142]
   ↳ Parses `--exclude`, overriding the configured `exclude`. Refused later when the configuration never declared `exclude`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:300]
     ↳ Parses a comma-separated list, dropping blanks. Forwarded here, since `ConfigurationService` is the one public service.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:27]
       ↳ Parses a comma-separated list, dropping blank entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:32]
```

**6. `MeasureCommand.parseInclude`** — depth 4 · decorated-method

```text
🚀 MeasureCommand.parseInclude(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:176]
   ↳ Parses `--include`, a comma-separated list of globs overriding the configured `include`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:300]
     ↳ Parses a comma-separated list, dropping blanks. Forwarded here, since `ConfigurationService` is the one public service.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:27]
       ↳ Parses a comma-separated list, dropping blank entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:32]
```

**7. `PathCommand.parseDirectory`** — depth 4 · decorated-method

```text
🚀 PathCommand.parseDirectory(value: string | undefined): string [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:59]
   ↳ Parses the directory whose Nx workspace this run reads.
  └─> ConfigurationService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:315]
     ↳ Parses a path option that falls back to the working directory.
    └─> InputService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:53]
       ↳ Parses a path option, defaulting to the working directory.
      └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
         ↳ Trims an optional string option, treating blank as absent.
```

**8. `PathCommand.parseExclude`** — depth 4 · decorated-method

```text
🚀 PathCommand.parseExclude(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:68]
   ↳ Parses `--exclude`, a comma-separated list of globs overriding the configured `exclude`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:300]
     ↳ Parses a comma-separated list, dropping blanks. Forwarded here, since `ConfigurationService` is the one public service.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:27]
       ↳ Parses a comma-separated list, dropping blank entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:32]
```

**9. `PathCommand.parseInclude`** — depth 4 · decorated-method

```text
🚀 PathCommand.parseInclude(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:100]
   ↳ Parses `--include`, a comma-separated list of globs overriding the configured `include`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:300]
     ↳ Parses a comma-separated list, dropping blanks. Forwarded here, since `ConfigurationService` is the one public service.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:27]
       ↳ Parses a comma-separated list, dropping blank entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:32]
```

**10. `CompareCommand.parseConfig`** — depth ≥ 3 · decorated-method

```text
🚀 CompareCommand.parseConfig(value: string | undefined): string [projects/ic-suite/codependix/codependix-cli/src/modules/compare/compare.command.ts:63]
   ↳ Parses `--config`, which every command that loads a configuration requires.
  └─> ConfigurationService.requireConfigurationPath(configurationPath: string | undefined, surface: string): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:322]
     ↳ Returns the main configuration path, refusing a missing or blank one. `surface` names its source in the refusal.
    └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/codependix/codependix-interface/src/modules/codependix-interface/codependix-interface.constants.ts:52]
```

**11. `CompareCommand.parseOutput`** — depth 3 · decorated-method

```text
🚀 CompareCommand.parseOutput(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/compare/compare.command.ts:94]
   ↳ Parses the file the report is written to.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**12. `MeasureCommand.parseConfig`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseConfig(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:107]
   ↳ Parses the required configuration path from command-line input.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**13. `MeasureCommand.parseFormat`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseFormat(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:163]
   ↳ Parses what `--format` prints to standard output. Validated later by `CombinedOutputService.resolveFormat`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**14. `MeasureCommand.parseJsonOutput`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseJsonOutput(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:189]
   ↳ Parses `--json-output`, the path to write every active graph type's combined JSON data to, keyed by graph type name.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**15. `MeasureCommand.parseMarkdownOutput`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseMarkdownOutput(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:202]
   ↳ Parses `--markdown-output`, the path to write every active graph type's combined, anchor-spliced Markdown diagram to.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**16. `MeasureCommand.parseProjects`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseProjects(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:272]
   ↳ Parses the projects a run selects, replacing `include`. Narrows the printed Workspace Graph and boundary gate.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**17. `MeasureCommand.parseTags`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseTags(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:285]
   ↳ Parses the Nx tags a run exports for, matched exactly against a project's own tags.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**18. `MeasureCommand.parseWrite`** — depth 3 · decorated-method

```text
🚀 MeasureCommand.parseWrite(value: boolean | undefined): boolean [projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:295]
   ↳ Parses the `--write` flag from command-line input.
  └─> ConfigurationService.parseFlagOption(value: boolean | undefined): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:305]
     ↳ Parses a valueless boolean flag, which is present or it is not.
    └─> InputService.parseFlagOption(value: boolean | undefined): boolean [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:39]
       ↳ Parses a valueless boolean flag: present means true.
```

**19. `PathCommand.parseConfig`** — depth 3 · decorated-method

```text
🚀 PathCommand.parseConfig(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:49]
   ↳ Parses the required configuration path from command-line input.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**20. `PathCommand.parseFormat`** — depth 3 · decorated-method

```text
🚀 PathCommand.parseFormat(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:91]
   ↳ Parses what `--format` prints to standard output. Defaults to Markdown when the flag was left off entirely.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**21. `PathCommand.parseProjects`** — depth 3 · decorated-method

```text
🚀 PathCommand.parseProjects(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:155]
   ↳ Parses the projects a query searches across.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**22. `PathCommand.parseTags`** — depth 3 · decorated-method

```text
🚀 PathCommand.parseTags(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:165]
   ↳ Parses the Nx tags a query searches across, matched exactly against project tags.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**23. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/ic-suite/codependix/codependix-cli/src/codependix-cli.main.ts:19]
   ↳ Bootstraps the CLI, logging to stderr since stdout is the result.
  └─> createCommandFactoryOptions(options?: CommandLoggingOptions): CommandFactoryOptions [projects/common/observability/src/modules/logger/logger.utilities.ts:15]
     ↳ Builds the options a command line's main file gives `CommandFactory.run`.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeasureCommand.report` | 6 | `ReportingService.reportRejection`, `ReportingService.reportUnmatchedSelection`, `ReportingService.reportEmptySelection`, `ReportingService.reportFailure`, `ReportingService.reportPassOutcomes`, `ReportingService.reportSuccess` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:53` |
| `CompareCommand.run` | 5 | `CompareCommand.refuseArguments`, `ComparisonDeliveryService.readDestination`, `BranchComparisonService.compareReferences`, `ComparisonDeliveryService.deliver`, `ComparisonReportService.render` | `projects/ic-suite/codependix/codependix-cli/src/modules/compare/compare.command.ts:122` |
| `MeasureCommand.run` | 3 | `ReportingService.reportRejection`, `MeasureCommand.report`, `RunService.measureWorkspace` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:304` |

<details>
<summary>21 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PathCommand.run` | 3 | `RunService.findPath`, `ReportingService.reportRejection`, `ReportingService.reportFailure` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:175` |
| `main` | 2 | `createCommandFactoryOptions`, `write(…)` | `projects/ic-suite/codependix/codependix-cli/src/codependix-cli.main.ts:19` |
| `CompareCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/codependix/codependix-cli/src/modules/compare/compare.command.ts:63` |
| `CompareCommand.parseOutput` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/compare/compare.command.ts:94` |
| `MeasureCommand.parseConfig` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:107` |
| `MeasureCommand.parseDirectory` | 1 | `ConfigurationService.parsePathOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:131` |
| `MeasureCommand.parseExclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:142` |
| `MeasureCommand.parseFormat` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:163` |
| `MeasureCommand.parseInclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:176` |
| `MeasureCommand.parseJsonOutput` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:189` |
| `MeasureCommand.parseMarkdownOutput` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:202` |
| `MeasureCommand.parseProjects` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:272` |
| `MeasureCommand.parseTags` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:285` |
| `MeasureCommand.parseWrite` | 1 | `ConfigurationService.parseFlagOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/measure/measure.command.ts:295` |
| `PathCommand.parseConfig` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:49` |
| `PathCommand.parseDirectory` | 1 | `ConfigurationService.parsePathOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:59` |
| `PathCommand.parseExclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:68` |
| `PathCommand.parseFormat` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:91` |
| `PathCommand.parseInclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:100` |
| `PathCommand.parseProjects` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:155` |
| `PathCommand.parseTags` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:165` |

</details>
<!-- callidescope:end -->
