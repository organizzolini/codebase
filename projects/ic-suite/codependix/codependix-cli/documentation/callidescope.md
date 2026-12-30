<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codependix/codependix-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 43 |
| Files | 16 |
| Calls traced | 29 |
| Call stacks | 20 |
| Deepest stack | 15 |
| Stacks through recursion | 0 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 15 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `MapCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 MapCommand.run(_passedParameters: string[], options?: MapCommandOptions): Promise<void> [projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:302]
   ↳ Runs what the command line asked for in the working directory, then logs what it found.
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

**2. `PathCommand.run`** — depth ≥ 14 · decorated-method

```text
🚀 PathCommand.run(passedParameters: string[], options?: PathCommandOptions): Promise<void> [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:175]
   ↳ Runs the path query in the working directory, then prints its report or logs why it could not.
  └─> RunService.findPath(…): Promise<PathRun> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:184]
     ↳ Finds the shortest connecting path between two nodes across the active graph levels.
    └─> RunService.guardRefusal(…)(): Promise<GraphRunContext> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:212]
      └─> RunService.resolveContext(…): Promise<GraphRunContext> [projects/ic-suite/codependix/codependix-core/src/modules/run/run.service.ts:163]
         ↳ Resolves the context every pass reads, from the configuration this run was given.
        └─> RunContextService.build(…): Promise<GraphRunContext> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:207]
           ↳ Reads the configuration and project graph a run acts on. Called once per run, so every pass shares the one read.
          └─> RunContextService.resolveProjectSets(…): Pick<GraphRunContext, "buildProjects" | "selectedProjects"> [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:162]
             ↳ Resolves the selection a run judges and the build set.
            └─> RunContextService.selectProjects(…): NxProject[] [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:188]
               ↳ Narrows every project to the `--projects` and `--tags` selection.
              └─> RunContextService.filter(…)(project: NxProject): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:193]
                └─> RunContextService.isSelectedBy(…): boolean [projects/ic-suite/codependix/codependix-core/src/modules/run/modules/run-context/run-context.service.ts:48]
                   ↳ Whether a configuration's selection claims one project.
                  └─> ConfigurationService.isProjectSelected(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:181]
                     ↳ Whether a project is in the command line's selection.
                    └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:69]
                       ↳ Whether `--projects` or `--tags` names a project.
                      └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
                         ↳ Whether a project's name or its root matches at least one glob.
                        └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:84]
                           ↳ Whether a project's name matches at least one of a list of globs.
                          └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:85]
```

**3. `MapCommand.parseDirectory`** — depth 4 · decorated-method

```text
🚀 MapCommand.parseDirectory(value: string | undefined): string [projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:129]
   ↳ Parses the directory whose Nx workspace this run reads.
  └─> ConfigurationService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:257]
     ↳ Parses a path option that falls back to the working directory.
    └─> InputService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:70]
       ↳ Parses a path option, defaulting to the working directory.
      └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
         ↳ Trims an optional string option, treating blank as absent.
```

<details>
<summary>17 more call stacks</summary>

**4. `MapCommand.parseExclude`** — depth 4 · decorated-method

```text
🚀 MapCommand.parseExclude(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:140]
   ↳ Parses `--exclude`, overriding the configured `exclude`. Refused later when the configuration never declared `exclude`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:242]
     ↳ Parses a comma-separated list, dropping blanks. Forwarded here, since `ConfigurationService` is the one public service.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Parses a comma-separated list, dropping blank entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:49]
```

**5. `MapCommand.parseInclude`** — depth 4 · decorated-method

```text
🚀 MapCommand.parseInclude(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:174]
   ↳ Parses `--include`, a comma-separated list of globs overriding the configured `include`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:242]
     ↳ Parses a comma-separated list, dropping blanks. Forwarded here, since `ConfigurationService` is the one public service.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Parses a comma-separated list, dropping blank entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:49]
```

**6. `PathCommand.parseDirectory`** — depth 4 · decorated-method

```text
🚀 PathCommand.parseDirectory(value: string | undefined): string [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:59]
   ↳ Parses the directory whose Nx workspace this run reads.
  └─> ConfigurationService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:257]
     ↳ Parses a path option that falls back to the working directory.
    └─> InputService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:70]
       ↳ Parses a path option, defaulting to the working directory.
      └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
         ↳ Trims an optional string option, treating blank as absent.
```

**7. `PathCommand.parseExclude`** — depth 4 · decorated-method

```text
🚀 PathCommand.parseExclude(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:68]
   ↳ Parses `--exclude`, a comma-separated list of globs overriding the configured `exclude`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:242]
     ↳ Parses a comma-separated list, dropping blanks. Forwarded here, since `ConfigurationService` is the one public service.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Parses a comma-separated list, dropping blank entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:49]
```

**8. `PathCommand.parseInclude`** — depth 4 · decorated-method

```text
🚀 PathCommand.parseInclude(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:100]
   ↳ Parses `--include`, a comma-separated list of globs overriding the configured `include`.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:242]
     ↳ Parses a comma-separated list, dropping blanks. Forwarded here, since `ConfigurationService` is the one public service.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Parses a comma-separated list, dropping blank entries.
      └─> InputService.map(…)(entry: string): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:49]
```

**9. `MapCommand.parseConfig`** — depth 3 · decorated-method

```text
🚀 MapCommand.parseConfig(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:105]
   ↳ Parses the required configuration path from command-line input.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
       ↳ Trims an optional string option, treating blank as absent.
```

**10. `MapCommand.parseFormat`** — depth 3 · decorated-method

```text
🚀 MapCommand.parseFormat(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:161]
   ↳ Parses what `--format` prints to standard output. Validated later by `CombinedOutputService.resolveFormat`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
       ↳ Trims an optional string option, treating blank as absent.
```

**11. `MapCommand.parseJsonOutput`** — depth 3 · decorated-method

```text
🚀 MapCommand.parseJsonOutput(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:187]
   ↳ Parses `--json-output`, the path to write every active graph type's combined JSON data to, keyed by graph type name.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
       ↳ Trims an optional string option, treating blank as absent.
```

**12. `MapCommand.parseMarkdownOutput`** — depth 3 · decorated-method

```text
🚀 MapCommand.parseMarkdownOutput(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:200]
   ↳ Parses `--markdown-output`, the path to write every active graph type's combined, anchor-spliced Markdown diagram to.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
       ↳ Trims an optional string option, treating blank as absent.
```

**13. `MapCommand.parseProjects`** — depth 3 · decorated-method

```text
🚀 MapCommand.parseProjects(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:270]
   ↳ Parses the projects a run exports for, beyond `include`. Also narrows the Workspace Graph and boundary gate to them.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
       ↳ Trims an optional string option, treating blank as absent.
```

**14. `MapCommand.parseTags`** — depth 3 · decorated-method

```text
🚀 MapCommand.parseTags(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:283]
   ↳ Parses the Nx tags a run exports for, matched exactly against a project's own tags.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
       ↳ Trims an optional string option, treating blank as absent.
```

**15. `MapCommand.parseWrite`** — depth 3 · decorated-method

```text
🚀 MapCommand.parseWrite(value: boolean | undefined): boolean [projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:293]
   ↳ Parses the `--write` flag from command-line input.
  └─> ConfigurationService.parseFlagOption(value: boolean | undefined): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:247]
     ↳ Parses a valueless boolean flag, which is present or it is not.
    └─> InputService.parseFlagOption(value: boolean | undefined): boolean [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:56]
       ↳ Parses a valueless boolean flag: present means true.
```

**16. `PathCommand.parseConfig`** — depth 3 · decorated-method

```text
🚀 PathCommand.parseConfig(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:49]
   ↳ Parses the required configuration path from command-line input.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
       ↳ Trims an optional string option, treating blank as absent.
```

**17. `PathCommand.parseFormat`** — depth 3 · decorated-method

```text
🚀 PathCommand.parseFormat(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:91]
   ↳ Parses what `--format` prints to standard output. Defaults to Markdown when the flag was left off entirely.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
       ↳ Trims an optional string option, treating blank as absent.
```

**18. `PathCommand.parseProjects`** — depth 3 · decorated-method

```text
🚀 PathCommand.parseProjects(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:155]
   ↳ Parses the projects a query searches across beyond `include`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
       ↳ Trims an optional string option, treating blank as absent.
```

**19. `PathCommand.parseTags`** — depth 3 · decorated-method

```text
🚀 PathCommand.parseTags(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:165]
   ↳ Parses the Nx tags a query searches across, matched exactly against project tags.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:61]
       ↳ Trims an optional string option, treating blank as absent.
```

**20. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/ic-suite/codependix/codependix-cli/src/codependix-cli.main.ts:14]
   ↳ Bootstraps the CLI. Stdout belongs to the result, so every diagnostic goes to stderr, set before anything logs.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/ic-suite/codependix/codependix-cli/src/codependix-cli.constants.ts:12]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MapCommand.report` | 6 | `ReportingService.reportRejection`, `ReportingService.reportUnmatchedSelection`, `ReportingService.reportEmptySelection`, `ReportingService.reportFailure`, `ReportingService.reportPassOutcomes`, `ReportingService.reportSuccess` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:52` |
| `PathCommand.run` | 3 | `RunService.findPath`, `ReportingService.reportRejection`, `ReportingService.reportFailure` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:175` |
| `MapCommand.run` | 2 | `MapCommand.report`, `RunService.mapWorkspace` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:302` |

<details>
<summary>18 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MapCommand.parseConfig` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:105` |
| `MapCommand.parseDirectory` | 1 | `ConfigurationService.parsePathOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:129` |
| `MapCommand.parseExclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:140` |
| `MapCommand.parseFormat` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:161` |
| `MapCommand.parseInclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:174` |
| `MapCommand.parseJsonOutput` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:187` |
| `MapCommand.parseMarkdownOutput` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:200` |
| `MapCommand.parseProjects` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:270` |
| `MapCommand.parseTags` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:283` |
| `MapCommand.parseWrite` | 1 | `ConfigurationService.parseFlagOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/map/map.command.ts:293` |
| `PathCommand.parseConfig` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:49` |
| `PathCommand.parseDirectory` | 1 | `ConfigurationService.parsePathOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:59` |
| `PathCommand.parseExclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:68` |
| `PathCommand.parseFormat` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:91` |
| `PathCommand.parseInclude` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:100` |
| `PathCommand.parseProjects` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:155` |
| `PathCommand.parseTags` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-cli/src/modules/path/path.command.ts:165` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/ic-suite/codependix/codependix-cli/src/codependix-cli.main.ts:14` |

</details>
<!-- callidescope:end -->
