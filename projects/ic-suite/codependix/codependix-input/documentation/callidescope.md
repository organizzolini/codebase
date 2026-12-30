<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codependix/codependix-input`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 66 |
| Files | 23 |
| Calls traced | 63 |
| Call stacks | 19 |
| Deepest stack | 6 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 7 |
| `maximumCallableBreadth` | 4 |

### Call stacks (depth)

**1. `ConfigurationService.resolveForProject`** — depth 6 · exported

```text
🚀 ConfigurationService.resolveForProject(args: ResolveForProjectArguments): ResolvedCodependixGraphOutput [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:385]
   ↳ Resolves one project's export configuration for one graph type.
  └─> ConfigurationService.isProjectIncluded(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:172]
     ↳ Whether a project gets graphs: named by `--projects` or `--tags`, else matched by `include`. `exclude` wins over both.
    └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:71]
       ↳ Whether `--projects` or `--tags` names a project.
      └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:91]
         ↳ Whether a project's name or its root matches at least one glob.
        └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:86]
           ↳ Whether a project's name matches at least one of a list of globs.
          └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:87]
```

**2. `ConfigurationService.selectMode`** — depth 6 · exported

```text
🚀 ConfigurationService.selectMode(options: MeasureCommandOptions): RunModeSelection [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:431]
   ↳ Reads the flags into what the run writes and what it fails on.
  └─> FlagResolutionService.selectMode(options: MeasureCommandOptions): RunModeSelection [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:95]
     ↳ Reads the flags into what the run writes and fails on.
    └─> FlagResolutionService.readCheckNames(value: string | true | undefined, errors: string[]): Set<string> [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:47]
       ↳ Reads `--check` into the things the run fails on.
      └─> FlagResolutionService.validateCheckNames(names: string[], errors: string[]): Set<string> [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:72]
         ↳ Keeps the names `--check` knows and complains about the rest.
        └─> FlagResolutionService.describeAcceptedCheckNames(problem: string): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:34]
           ↳ States what `--check` accepts, in front of whatever went wrong.
          └─> FlagResolutionService.map(…)(name: string): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:35]
```

**3. `ConfigurationService.isProjectIncluded`** — depth 5 · exported

```text
🚀 ConfigurationService.isProjectIncluded(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:172]
   ↳ Whether a project gets graphs: named by `--projects` or `--tags`, else matched by `include`. `exclude` wins over both.
  └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:71]
     ↳ Whether `--projects` or `--tags` names a project.
    └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:91]
       ↳ Whether a project's name or its root matches at least one glob.
      └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:86]
         ↳ Whether a project's name matches at least one of a list of globs.
        └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:87]
```

<details>
<summary>16 more call stacks</summary>

**4. `ConfigurationService.isProjectSelected`** — depth 5 · exported

```text
🚀 ConfigurationService.isProjectSelected(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:190]
   ↳ Whether a project is in the command line's selection.
  └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:71]
     ↳ Whether `--projects` or `--tags` names a project.
    └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:91]
       ↳ Whether a project's name or its root matches at least one glob.
      └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:86]
         ↳ Whether a project's name matches at least one of a list of globs.
        └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:87]
```

**5. `ConfigurationService.loadConfiguration`** — depth ≥ 5 · exported

```text
🚀 ConfigurationService.loadConfiguration(args: LoadConfigurationArguments): Promise<ResolvedCodependixConfiguration> [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:246]
   ↳ Loads and validates a configuration file.
  └─> ConfigurationLoaderService.readAuthoredConfiguration(args: { configurationPath: string; }): Promise<CodependixConfiguration> [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:94]
     ↳ Reads the main configuration file at the given path.
    └─> ConfigurationLoaderService.parseConfigurationFile(resolvedPath: string): Promise<CodependixConfiguration> [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:74]
       ↳ Loads and validates one configuration file at a resolved path.
      └─> ConfigurationLoaderService.loadConfigurationModule(args: { configurationPath: string; extension: string; }): Promise<unknown> [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:55]
         ↳ Loads a configuration module, choosing the reader by extension.
        └─> ConfigurationLoaderService.readDefaultExport(importedModule: unknown): unknown [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:40]
           ↳ Reads what a configuration module exported, through either interop shape.
```

**6. `ConfigurationService.resolveConfiguration`** — depth 4 · exported

```text
🚀 ConfigurationService.resolveConfiguration(…): ResolvedCodependixConfiguration [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:364]
   ↳ Fills in every field a configuration file may omit.
  └─> ConfigurationService.resolveSelection(…): ResolvedCodependixSelection [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:143]
     ↳ Splits `--projects` and `--tags` into lists, and reads `--no-dependencies` as building over the selection alone.
    └─> ConfigurationService.splitSelectionArgument(argument: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:154]
       ↳ Splits one comma-separated argument, trimming and dropping blanks.
      └─> ConfigurationService.filter(…)(entry: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:158]
```

**7. `ConfigurationService.listProjectOutputPaths`** — depth 3 · exported

```text
🚀 ConfigurationService.listProjectOutputPaths(projectConfiguration: CodependixProjectConfiguration): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:198]
   ↳ The files a project's configuration has a `write` touch, project-relative.
  └─> ConfigurationService.flatMap(…)(…): (string | undefined)[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:201]
    └─> ConfigurationService.resolveGraphOutput(output: CodependixGraphOutput | undefined): ResolvedCodependixGraphOutput [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:119]
       ↳ Applies defaults to one graph type's export configuration.
```

**8. `ConfigurationService.listSelectionProbes`** — depth 3 · exported

```text
🚀 ConfigurationService.listSelectionProbes(configuration: ResolvedCodependixConfiguration): SelectionProbe[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:216]
   ↳ Each `--projects` and `--tags` entry to be matched alone, projects first.
  └─> ConfigurationService.map(…)(entry: string): SelectionProbe [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:236]
    └─> ConfigurationService.probe(kind: "projects" | "tags", entry: string): SelectionProbe [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:219]
```

**9. `ConfigurationService.loadProjectConfiguration`** — depth ≥ 3 · exported

```text
🚀 ConfigurationService.loadProjectConfiguration(…): Promise<CodependixProjectConfiguration | undefined> [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:262]
   ↳ Loads one project's own configuration file, or `undefined`.
  └─> ConfigurationLoaderService.loadConfigurationModule(args: { configurationPath: string; extension: string; }): Promise<unknown> [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:55]
     ↳ Loads a configuration module, choosing the reader by extension.
    └─> ConfigurationLoaderService.readDefaultExport(importedModule: unknown): unknown [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:40]
       ↳ Reads what a configuration module exported, through either interop shape.
```

**10. `ConfigurationService.parseCommaDelimitedOption`** — depth 3 · exported

```text
🚀 ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:294]
   ↳ Parses a comma-separated list, dropping blanks. Forwarded here, since `ConfigurationService` is the one public service.
  └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:27]
     ↳ Parses a comma-separated list, dropping blank entries.
    └─> InputService.map(…)(entry: string): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:32]
```

**11. `ConfigurationService.parsePathOption`** — depth 3 · exported

```text
🚀 ConfigurationService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:309]
   ↳ Parses a path option that falls back to the working directory.
  └─> InputService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:53]
     ↳ Parses a path option, defaulting to the working directory.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**12. `ConfigurationService.parseFlagOption`** — depth 2 · exported

```text
🚀 ConfigurationService.parseFlagOption(value: boolean | undefined): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:299]
   ↳ Parses a valueless boolean flag, which is present or it is not.
  └─> InputService.parseFlagOption(value: boolean | undefined): boolean [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:39]
     ↳ Parses a valueless boolean flag: present means true.
```

**13. `ConfigurationService.parseOptionalOption`** — depth 2 · exported

```text
🚀 ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:304]
   ↳ Trims an optional string option, treating blank as absent.
  └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
     ↳ Trims an optional string option, treating blank as absent.
```

**14. `ConfigurationService.requireConfigurationPath`** — depth ≥ 2 · exported

```text
🚀 ConfigurationService.requireConfigurationPath(configurationPath: string | undefined, surface: string): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:316]
   ↳ Returns the main configuration path, refusing a missing or blank one. `surface` names its source in the refusal.
  └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/codependix/codependix-interface/src/modules/codependix-interface/codependix-interface.constants.ts:52]
```

**15. `ConfigurationService.requireProjectConfigurationPath`** — depth ≥ 2 · exported

```text
🚀 ConfigurationService.requireProjectConfigurationPath(projectConfigurationPath: string | undefined, surface: string): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:330]
   ↳ Returns the per-project configuration path, refusing a missing or blank one. `surface` names its source in the refusal.
  └─> ProjectConfigurationPathRequiredError.constructor(surface: string): ProjectConfigurationPathRequiredError [projects/ic-suite/codependix/codependix-interface/src/modules/codependix-interface/codependix-interface.constants.ts:78]
```

**16. `ConfigurationService.requireProjectTsconfigPath`** — depth ≥ 2 · exported

```text
🚀 ConfigurationService.requireProjectTsconfigPath(projectTsconfigPath: string | undefined, surface: string): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:347]
   ↳ Returns the per-project TypeScript configuration path, refusing a missing or blank one. `surface` names its source in…
  └─> ProjectTsconfigPathRequiredError.constructor(surface: string): ProjectTsconfigPathRequiredError [projects/ic-suite/codependix/codependix-interface/src/modules/codependix-interface/codependix-interface.constants.ts:93]
```

**17. `ConfigurationService.resolveForWorkspace`** — depth 2 · exported

```text
🚀 ConfigurationService.resolveForWorkspace(…): ResolvedCodependixGraphOutput [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:418]
   ↳ Resolves the Workspace Graph's export for one graph type. `include` and `exclude` never apply to it.
  └─> ConfigurationService.resolveGraphOutput(output: CodependixGraphOutput | undefined): ResolvedCodependixGraphOutput [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:119]
     ↳ Applies defaults to one graph type's export configuration.
```

**18. `ConfigurationService.touchesFiles`** — depth 2 · exported

```text
🚀 ConfigurationService.touchesFiles(mode: RunMode): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:436]
   ↳ Whether a run reads or rewrites the files its exports live in.
  └─> FlagResolutionService.touchesFiles(mode: RunMode): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:129]
     ↳ Whether a run reads or rewrites its exports. `--check boundaries` alone touches no file, so it is safe on a branch.
```

**19. `refine(…)`** — depth 2 · orphan-root

```text
🚀 refine(…)(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.constants.ts:29]
  └─> some(…)(value: string[] | undefined): value is string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.constants.ts:29]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `FlagResolutionService.readCheckNames` | 4 | `FlagResolutionService.filter(…)`, `FlagResolutionService.map(…)`, `FlagResolutionService.describeAcceptedCheckNames`, `FlagResolutionService.validateCheckNames` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:47` |
| `ConfigurationService.isProjectIncluded` | 3 | `ConfigurationService.hasCommandLineSelection`, `ConfigurationService.isProjectNamedOnCommandLine`, `ConfigurationService.matchesAnyName` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:172` |
| `ConfigurationService.loadConfiguration` | 3 | `ConfigurationLoaderService.readAuthoredConfiguration`, `OverrideResolutionService.applyOverrides`, `ConfigurationService.resolveConfiguration` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:246` |

<details>
<summary>36 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ConfigurationService.loadProjectConfiguration` | 3 | `ConfigurationLoaderService.resolveProjectConfigurationFile`, `UnknownConfigurationFileTypeError.constructor`, `ConfigurationLoaderService.loadConfigurationModule` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:262` |
| `OverrideResolutionService.resolveOverride` | 2 | `InputError.constructor`, `buildUndeclaredOverrideMessage` | `projects/ic-suite/codependix/codependix-input/src/modules/override-resolution/override-resolution.service.ts:30` |
| `ConfigurationLoaderService.parseConfigurationFile` | 2 | `UnknownConfigurationFileTypeError.constructor`, `ConfigurationLoaderService.loadConfigurationModule` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:74` |
| `ConfigurationLoaderService.readAuthoredConfiguration` | 2 | `ConfigurationLoaderService.parseConfigurationFile`, `ConfigurationLoaderService.resolveConfigurationPath` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:94` |
| `FlagResolutionService.selectMode` | 2 | `FlagResolutionService.readCheckNames`, `FlagResolutionService.emptyMode` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:95` |
| `ConfigurationService.isProjectNamedOnCommandLine` | 2 | `ConfigurationService.matchesAnyName`, `ConfigurationService.some(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:71` |
| `ConfigurationService.splitSelectionArgument` | 2 | `ConfigurationService.filter(…)`, `ConfigurationService.map(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:154` |
| `ConfigurationService.isProjectSelected` | 2 | `ConfigurationService.hasCommandLineSelection`, `ConfigurationService.isProjectNamedOnCommandLine` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:190` |
| `ConfigurationService.listProjectOutputPaths` | 2 | `ConfigurationService.flatMap(…)`, `ConfigurationService.filter(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:198` |
| `ConfigurationService.listSelectionProbes` | 2 | `ConfigurationService.map(…)`, `ConfigurationService.map(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:216` |
| `ConfigurationService.resolveConfiguration` | 2 | `ConfigurationService.resolveBoundaries`, `ConfigurationService.resolveSelection` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:364` |
| `ConfigurationService.resolveForProject` | 2 | `ConfigurationService.isProjectIncluded`, `ConfigurationService.resolveGraphOutput` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:385` |
| `refine(…)` | 1 | `some(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.constants.ts:29` |
| `InputService.parseCommaDelimitedOption` | 1 | `InputService.map(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:27` |
| `InputService.parsePathOption` | 1 | `InputService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:53` |
| `OverrideResolutionService.applyOverrides` | 1 | `OverrideResolutionService.resolveOverride` | `projects/ic-suite/codependix/codependix-input/src/modules/override-resolution/override-resolution.service.ts:56` |
| `ConfigurationLoaderService.loadConfigurationModule` | 1 | `ConfigurationLoaderService.readDefaultExport` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:55` |
| `ConfigurationLoaderService.resolveConfigurationPath` | 1 | `ConfigurationFileNotFoundError.constructor` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:103` |
| `FlagResolutionService.describeAcceptedCheckNames` | 1 | `FlagResolutionService.map(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:34` |
| `FlagResolutionService.validateCheckNames` | 1 | `FlagResolutionService.describeAcceptedCheckNames` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:72` |
| `ConfigurationService.matchesAnyGlob` | 1 | `ConfigurationService.some(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:86` |
| `ConfigurationService.matchesAnyName` | 1 | `ConfigurationService.matchesAnyGlob` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:91` |
| `ConfigurationService.resolveSelection` | 1 | `ConfigurationService.splitSelectionArgument` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:143` |
| `ConfigurationService.flatMap(…)` | 1 | `ConfigurationService.resolveGraphOutput` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:201` |
| `ConfigurationService.map(…)` | 1 | `ConfigurationService.probe` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:236` |
| `ConfigurationService.map(…)` | 1 | `ConfigurationService.probe` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:239` |
| `ConfigurationService.parseCommaDelimitedOption` | 1 | `InputService.parseCommaDelimitedOption` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:294` |
| `ConfigurationService.parseFlagOption` | 1 | `InputService.parseFlagOption` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:299` |
| `ConfigurationService.parseOptionalOption` | 1 | `InputService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:304` |
| `ConfigurationService.parsePathOption` | 1 | `InputService.parsePathOption` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:309` |
| `ConfigurationService.requireConfigurationPath` | 1 | `ConfigurationPathRequiredError.constructor` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:316` |
| `ConfigurationService.requireProjectConfigurationPath` | 1 | `ProjectConfigurationPathRequiredError.constructor` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:330` |
| `ConfigurationService.requireProjectTsconfigPath` | 1 | `ProjectTsconfigPathRequiredError.constructor` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:347` |
| `ConfigurationService.resolveForWorkspace` | 1 | `ConfigurationService.resolveGraphOutput` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:418` |
| `ConfigurationService.selectMode` | 1 | `FlagResolutionService.selectMode` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:431` |
| `ConfigurationService.touchesFiles` | 1 | `FlagResolutionService.touchesFiles` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:436` |

</details>
<!-- callidescope:end -->
