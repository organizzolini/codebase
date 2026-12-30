<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-input`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 119 |
| Files | 29 |
| Calls traced | 143 |
| Call stacks | 23 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 8 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `ConfigurationService.loadProjectConfigurations`** — depth ≥ 7 · exported

```text
🚀 ConfigurationService.loadProjectConfigurations(…): Promise<LoadedProjectConfiguration[]> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:78]
   ↳ Loads and validates every traced project's own configuration file.
  └─> ProjectConfigurationService.loadProjectConfigurations(…): Promise<LoadedProjectConfiguration[]> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:378]
     ↳ Loads each traced project's own file, which must exist and be complete. The run's own file is skipped.
    └─> ProjectConfigurationService.loadProjectConfiguration(…): Promise<LoadedProjectConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:283]
       ↳ Reads one project's configuration file.
      └─> ConfigurationService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:71]
         ↳ Loads a configuration, and says what the file itself declared and which file answered.
        └─> ConfigurationFileService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:225]
           ↳ Loads a configuration, returning the authored object and the file it came from.
          └─> ConfigurationFileService.resolveConfigurationPath(configurationPath: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:105]
             ↳ Resolves a configuration path against the working directory, and nothing else.
            └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:77]
```

**2. `ConfigurationService.prepareRun`** — depth ≥ 7 · exported

```text
🚀 ConfigurationService.prepareRun(…): Promise<RunPreparation> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:110]
   ↳ Reads a command line and its configuration into what the run will do, rooted where the run was started.
  └─> RunPlanService.prepareRun(…): Promise<RunPreparation> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:159]
     ↳ Reads the command line and configuration into what the run will do. Refusals are returned rather than reported.
    └─> RunPlanService.selectMode(options: Partial<CallidescopeCommandOptions>): RunModeSelection [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:239]
       ↳ Reads the flags into what the run writes and fails on. `--write` with `--check reports` is refused.
      └─> RunPlanService.readCheckNames(options: Partial<CallidescopeCommandOptions>, errors: string[]): Set<string> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:58]
         ↳ Reads `--check` into the checks a run fails on: every limit without it, none for `--write` alone.
        └─> RunPlanService.validateCheckNames(names: string[], errors: string[]): Set<string> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:88]
           ↳ Keeps the names `--check` knows and complains about the rest.
          └─> RunPlanService.describeAcceptedCheckNames(problem: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:51]
             ↳ States what `--check` accepts, in front of whatever went wrong.
            └─> RunPlanService.map(…)(name: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:52]
```

**3. `ConfigurationService.prepareLookup`** — depth ≥ 6 · exported

```text
🚀 ConfigurationService.prepareLookup(options: AddressCommandOptions, workspaceRoot: string): Promise<PreparedLookup> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:98]
   ↳ Reads a lookup's scoping flags into a configuration, rooted where the run was started.
  └─> RunPlanService.prepareLookup(…): Promise<PreparedLookup> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:110]
     ↳ Reads a lookup's scoping flags into a workspace root and configuration. A bad command line throws.
    └─> ConfigurationService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:71]
       ↳ Loads a configuration, and says what the file itself declared and which file answered.
      └─> ConfigurationFileService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:225]
         ↳ Loads a configuration, returning the authored object and the file it came from.
        └─> ConfigurationFileService.resolveConfigurationPath(configurationPath: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:105]
           ↳ Resolves a configuration path against the working directory, and nothing else.
          └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:77]
```

<details>
<summary>20 more call stacks</summary>

**4. `ConfigurationService.resolveFormatOption`** — depth ≥ 6 · exported

```text
🚀 ConfigurationService.resolveFormatOption<Options extends CallidescopeFormatOptions>(options: Options): Promise<Options> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:178]
   ↳ Fills `--format` in where wanted. Offered, not required: scripted runs without a terminal keep the caller's default.
  └─> ConfigurationService.promptForSelect(…): Promise<Choice> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:127]
     ↳ Prompts for one value out of a fixed set of choices.
    └─> InputService.promptForSelect(…): Promise<Choice> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:145]
       ↳ Prompts for one value out of a fixed set of choices.
      └─> InputService.assertCanPrompt(subject: string): void [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:39]
         ↳ Refuses to draw a prompt nobody can answer. `prompts` would exit 0 without doing anything.
        └─> missingInputError(subject: string): InputError [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.constants.ts:8]
           ↳ Refuses a prompt on a non-terminal, which exits 0 silently.
          └─> InputError.constructor(message: string): InputError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:102]
```

**5. `ConfigurationService.resolveLimits`** — depth 6 · exported

```text
🚀 ConfigurationService.resolveLimits(args: ResolveProjectLimitsArguments): ProjectLimitsLookup [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:195]
   ↳ Resolves the limits every traced project is judged against.
  └─> ProjectConfigurationService.resolveLimits(args: ResolveProjectLimitsArguments): ProjectLimitsLookup [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:429]
     ↳ Resolves each traced project's depth and breadth limits. One resolver, so a gate and a listing cannot disagree.
    └─> ProjectConfigurationService.map(…)(projectConfiguration: LoadedProjectConfiguration): [string, ProjectLimits] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:434]
      └─> ProjectConfigurationService.buildProjectLimits(…): ProjectLimits [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:88]
         ↳ Resolves a project's call-stack limits and React limits against workspace defaults.
        └─> ProjectConfigurationService.buildReactLimits(…): ResolvedCallidescopeReactLimits [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:118]
           ↳ Resolves each React metric independently: project declarations override workspace defaults, and flags override a…
          └─> ProjectConfigurationService.overrideLimit(…): number | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:331]
             ↳ Applies one command-line limit override to one project's declared limit.
```

**6. `ConfigurationService.hasProjectConfiguration`** — depth 5 · exported

```text
🚀 ConfigurationService.hasProjectConfiguration(args: HasProjectConfigurationArguments): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:61]
   ↳ Whether a project has a configuration file of its own.
  └─> ProjectConfigurationService.hasProjectConfiguration(…): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:353]
     ↳ Whether a project has a configuration file of its own, which the file a run was pointed at is not.
    └─> ProjectConfigurationService.locateProjectConfiguration(…): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:312]
       ↳ The file a project's configuration is read from, whether or not it exists.
      └─> ConfigurationService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:56]
         ↳ Whether a file exists at exactly this path.
        └─> ConfigurationFileService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:206]
           ↳ Whether a file exists at exactly this path. Nothing is searched for.
```

**7. `ConfigurationService.promptForAutocompleteMultiselect`** — depth ≥ 5 · exported

```text
🚀 ConfigurationService.promptForAutocompleteMultiselect(…): Promise<string[]> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:118]
   ↳ Prompts for several values at once, completing the list as it is typed.
  └─> InputService.promptForAutocompleteMultiselect(…): Promise<string[]> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:96]
     ↳ Prompts for several values, completing as typed. Selecting nothing is refused, since it cannot be told from an escape.
    └─> InputService.assertCanPrompt(subject: string): void [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:39]
       ↳ Refuses to draw a prompt nobody can answer. `prompts` would exit 0 without doing anything.
      └─> missingInputError(subject: string): InputError [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.constants.ts:8]
         ↳ Refuses a prompt on a non-terminal, which exits 0 silently.
        └─> InputError.constructor(message: string): InputError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:102]
```

**8. `ConfigurationService.promptForSelect`** — depth ≥ 5 · exported

```text
🚀 ConfigurationService.promptForSelect(…): Promise<Choice> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:127]
   ↳ Prompts for one value out of a fixed set of choices.
  └─> InputService.promptForSelect(…): Promise<Choice> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:145]
     ↳ Prompts for one value out of a fixed set of choices.
    └─> InputService.assertCanPrompt(subject: string): void [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:39]
       ↳ Refuses to draw a prompt nobody can answer. `prompts` would exit 0 without doing anything.
      └─> missingInputError(subject: string): InputError [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.constants.ts:8]
         ↳ Refuses a prompt on a non-terminal, which exits 0 silently.
        └─> InputError.constructor(message: string): InputError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:102]
```

**9. `ConfigurationService.loadConfigurationFile`** — depth ≥ 4 · exported

```text
🚀 ConfigurationService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:71]
   ↳ Loads a configuration, and says what the file itself declared and which file answered.
  └─> ConfigurationFileService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:225]
     ↳ Loads a configuration, returning the authored object and the file it came from.
    └─> ConfigurationFileService.resolveConfigurationPath(configurationPath: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:105]
       ↳ Resolves a configuration path against the working directory, and nothing else.
      └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:77]
```

**10. `ConfigurationService.resolveDirectories`** — depth 4 · exported

```text
🚀 ConfigurationService.resolveDirectories(…): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:167]
   ↳ The directories a run covers: the ones named, else the configured ones.
  └─> RunPlanService.resolveDirectories(args: ResolveDirectoriesArguments): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:232]
     ↳ The directories a run covers, by the rule its flags are resolved with.
    └─> FlagResolutionService.resolveDirectories(args: ResolveDirectoriesArguments): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:396]
       ↳ The directories a run covers: the ones named, else the configured ones.
      └─> FlagResolutionService.resolveList(…): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:301]
         ↳ Reads one list flag, preferring it over the configuration when it names anything. An empty list counts as absent.
```

**11. `ConfigurationFileService.loadConfiguration`** — depth ≥ 4 · orphan-root

```text
🚀 ConfigurationFileService.loadConfiguration(args: LoadConfigurationArguments): Promise<ResolvedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:213]
   ↳ Loads and validates a configuration file.
  └─> ConfigurationFileService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:225]
     ↳ Loads a configuration, returning the authored object and the file it came from.
    └─> ConfigurationFileService.resolveConfigurationPath(configurationPath: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:105]
       ↳ Resolves a configuration path against the working directory, and nothing else.
      └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:77]
```

**12. `ConfigurationService.parseCommaDelimitedOption`** — depth 3 · exported

```text
🚀 ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:88]
   ↳ Splits a comma-separated flag value into its parts.
  └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76]
     ↳ Splits a comma-separated flag into trimmed, non-empty entries.
    └─> InputService.map(…)(entry: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**13. `ConfigurationService.requireConfigurationPath`** — depth ≥ 3 · exported

```text
🚀 ConfigurationService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:136]
   ↳ Reads the configuration path, refusing an absent or blank one by surface.
  └─> InputService.requireConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:178]
     ↳ Trims the configuration path, refusing an absent or blank one, and names the surface it came from.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**14. `ConfigurationService.requireProjectConfigurationPath`** — depth ≥ 3 · exported

```text
🚀 ConfigurationService.requireProjectConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:144]
   ↳ Reads the project configuration path, refusing an absent or blank one by surface.
  └─> InputService.requireProjectConfigurationPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:194]
     ↳ Trims the project configuration path, refusing an absent or blank one, and names the surface it came from.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**15. `ConfigurationService.requireProjectTsconfigPath`** — depth ≥ 3 · exported

```text
🚀 ConfigurationService.requireProjectTsconfigPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:152]
   ↳ Reads the project tsconfig path, refusing an absent or blank one by surface.
  └─> InputService.requireProjectTsconfigPath(path: string | undefined, surface: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:210]
     ↳ Trims the project tsconfig path, refusing an absent or blank one, and names the surface it came from.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
       ↳ Trims an optional string option, treating blank as absent.
```

**16. `ConfigurationService.resolveConfiguration`** — depth 3 · exported

```text
🚀 ConfigurationService.resolveConfiguration(configuration: CallidescopeConfiguration): ResolvedCallidescopeConfiguration [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:160]
   ↳ Fills in every field a configuration file may leave out.
  └─> ConfigurationFileService.resolveConfiguration(configuration: CallidescopeConfiguration): ResolvedCallidescopeConfiguration [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:253]
     ↳ Fills in every field a configuration may leave out. Also used by hosts that assemble a configuration object themselves.
    └─> ConfigurationFileService.resolveDefaultExclude(…): Pick<ResolvedCallidescopeConfiguration, "defaultExclude" | "skipsHiddenFolders"> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:119]
       ↳ The globs every exclusion starts from: dependencies, and the defaults unless replaced.
```

**17. `flatMap(…)`** — depth 3 · orphan-root

```text
🚀 flatMap(…)(…): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:170]
  └─> readPermittedNames(…): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:26]
     ↳ Names a field adds; member fields are dotted, as `write.markdown`.
    └─> map(…)([member]: [string, ProjectFieldPermission]): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:36]
```

**18. `InputService.suggest`** — depth 3 · orphan-root

```text
🚀 InputService.suggest(input: string): Promise<{ title: string; value: string; }[]> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:107]
  └─> InputService.completeSuggestions(args: { input: string; suggestions: readonly string[]; }): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:49]
     ↳ Narrows suggestions to those containing the typed text.
    └─> InputService.filter(…)(suggestion: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:54]
```

**19. `flagResolutionError`** — depth ≥ 2 · exported

```text
🚀 flagResolutionError(reasons: readonly string[]): InputError [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.constants.ts:51]
   ↳ Joins flag mistakes into one `InputError`: one event to callers.
  └─> InputError.constructor(message: string): InputError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:102]
```

**20. `ConfigurationService.configurationFileExists`** — depth 2 · exported

```text
🚀 ConfigurationService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:56]
   ↳ Whether a file exists at exactly this path.
  └─> ConfigurationFileService.configurationFileExists(filePath: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:206]
     ↳ Whether a file exists at exactly this path. Nothing is searched for.
```

**21. `ConfigurationService.parseOptionalOption`** — depth 2 · exported

```text
🚀 ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:93]
   ↳ Reads a flag that may have been written without a value.
  └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:86]
     ↳ Trims an optional string option, treating blank as absent.
```

**22. `ConfigurationService.touchesFiles`** — depth 2 · exported

```text
🚀 ConfigurationService.touchesFiles(mode: RunMode): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:202]
   ↳ Whether a run reads or rewrites the files its reports live in.
  └─> RunPlanService.touchesFiles(mode: RunMode): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:284]
     ↳ Whether a run reads or rewrites its report files.
```

**23. `callbackSchema`** — depth 2 · orphan-root

```text
🚀 callbackSchema<TCallback>(): z.ZodType<TCallback> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:40]
   ↳ Any function: Zod cannot describe callbacks, and parsing wraps them.
  └─> custom(…)(value: unknown): value is Function [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:41]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `FlagResolutionService.resolveRunFlags` | 8 | `FlagResolutionService.resolveFormat`, `FlagResolutionService.resolveLimitOverrides`, `FlagResolutionService.resolveDirectories`, `FlagResolutionService.resolveEntryPoints`, `FlagResolutionService.resolveExclude`, `FlagResolutionService.resolveList`, `FlagResolutionService.resolveLimits`, `FlagResolutionService.resolveWrite` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:407` |
| `ProjectConfigurationService.loadProjectConfigurations` | 7 | `ProjectConfigurationPathMissingError.constructor`, `ProjectConfigurationService.locateProjectConfiguration`, `ConfigurationService.configurationFileExists`, `ProjectConfigurationMissingError.constructor`, `ProjectConfigurationService.loadProjectConfiguration`, `ProjectConfigurationService.assertNoForbiddenFields`, `ProjectConfigurationService.assertComplete` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:378` |
| `ConfigurationFileService.resolveConfiguration` | 5 | `ConfigurationFileService.resolveDefaultExclude`, `ConfigurationFileService.resolveEntryPoints`, `ConfigurationFileService.resolveLimits`, `ConfigurationFileService.resolveJsonOutput`, `ConfigurationFileService.resolveMarkdownDestination` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:253` |

<details>
<summary>66 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ConfigurationFileService.loadConfigurationFile` | 4 | `ConfigurationFileService.resolveConfigurationPath`, `UnknownConfigurationFileTypeError.constructor`, `ConfigurationFileService.loadConfigurationModule`, `ConfigurationFileService.resolveConfiguration` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:225` |
| `InputService.promptForAutocompleteMultiselect` | 4 | `InputService.assertCanPrompt`, `InputService.map(…)`, `promptCancelledError`, `InputService.filter(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:96` |
| `InputService.promptForSelect` | 4 | `InputService.assertCanPrompt`, `InputService.map(…)`, `promptCancelledError`, `InputService.find(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:145` |
| `RunPlanService.readCheckNames` | 4 | `RunPlanService.describeAcceptedCheckNames`, `RunPlanService.filter(…)`, `RunPlanService.map(…)`, `RunPlanService.validateCheckNames` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:58` |
| `ProjectConfigurationService.resolveLimits` | 3 | `ProjectConfigurationService.buildWorkspaceLimits`, `ProjectConfigurationService.map(…)`, `ProjectConfigurationService.map(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:429` |
| `RunPlanService.prepareLookup` | 3 | `ConfigurationService.loadConfigurationFile`, `FlagResolutionService.resolveRunFlags`, `flagResolutionError` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:110` |
| `RunPlanService.prepareRun` | 3 | `RunPlanService.selectMode`, `ConfigurationService.loadConfigurationFile`, `FlagResolutionService.resolveRunFlags` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:159` |
| `RunPlanService.selectMode` | 3 | `RunPlanService.readCheckNames`, `RunPlanService.filter(…)`, `RunPlanService.map(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:239` |
| `readPermittedNames` | 2 | `map(…)`, `filter(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:26` |
| `InputService.assertCanPrompt` | 2 | `InputService.isAtTerminal`, `missingInputError` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:39` |
| `InputService.suggest` | 2 | `InputService.map(…)`, `InputService.completeSuggestions` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:107` |
| `InputService.requireConfigurationPath` | 2 | `InputService.parseOptionalOption`, `ConfigurationPathRequiredError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:178` |
| `InputService.requireProjectConfigurationPath` | 2 | `InputService.parseOptionalOption`, `ProjectConfigurationPathRequiredError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:194` |
| `InputService.requireProjectTsconfigPath` | 2 | `InputService.parseOptionalOption`, `ProjectTsconfigPathRequiredError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:210` |
| `ProjectConfigurationService.assertComplete` | 2 | `ProjectConfigurationService.findMissingField`, `ProjectConfigurationIncompleteError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:52` |
| `ProjectConfigurationService.assertNoForbiddenFields` | 2 | `ProjectConfigurationService.findForbiddenField`, `ProjectConfigurationFieldNotPermittedError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:71` |
| `ProjectConfigurationService.buildProjectLimits` | 2 | `ProjectConfigurationService.overrideLimit`, `ProjectConfigurationService.buildReactLimits` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:88` |
| `ProjectConfigurationService.buildWorkspaceLimits` | 2 | `ProjectConfigurationService.hasReactLimits`, `ProjectConfigurationService.buildReactLimits` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:150` |
| `ProjectConfigurationService.findForbiddenField` | 2 | `ProjectConfigurationService.findForbiddenMember`, `ProjectConfigurationService.readForbiddenField` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:179` |
| `ProjectConfigurationService.loadProjectConfiguration` | 2 | `ConfigurationService.loadConfigurationFile`, `ProjectConfigurationError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:283` |
| `ProjectConfigurationService.locateProjectConfiguration` | 2 | `ConfigurationService.configurationFileExists`, `ProjectConfigurationService.locate` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:312` |
| `ProjectConfigurationService.hasProjectConfiguration` | 2 | `ProjectConfigurationService.locateProjectConfiguration`, `ConfigurationService.configurationFileExists` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:353` |
| `FlagResolutionService.resolveCount` | 2 | `buildUndeclaredValueMessage`, `buildUnreadableCountMessage` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:49` |
| `FlagResolutionService.resolveEntryPoints` | 2 | `FlagResolutionService.resolveList`, `FlagResolutionService.resolveSwitch` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:113` |
| `FlagResolutionService.resolveFormat` | 2 | `FlagResolutionService.find(…)`, `buildUnknownFormatMessage` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:172` |
| `ConfigurationService.resolveFormatOption` | 2 | `InputService.isAtTerminal`, `ConfigurationService.promptForSelect` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:178` |
| `callbackSchema` | 1 | `custom(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:40` |
| `flatMap(…)` | 1 | `readPermittedNames` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:170` |
| `ConfigurationFileService.loadConfigurationModule` | 1 | `ConfigurationFileService.loadJsonConfiguration` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:65` |
| `ConfigurationFileService.resolveConfigurationPath` | 1 | `ConfigurationFileNotFoundError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:105` |
| `ConfigurationFileService.loadConfiguration` | 1 | `ConfigurationFileService.loadConfigurationFile` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:213` |
| `missingInputError` | 1 | `InputError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.constants.ts:8` |
| `promptCancelledError` | 1 | `InputError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.constants.ts:14` |
| `InputService.completeSuggestions` | 1 | `InputService.filter(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:49` |
| `InputService.parseCommaDelimitedOption` | 1 | `InputService.map(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76` |
| `ProjectConfigurationService.buildReactLimits` | 1 | `ProjectConfigurationService.overrideLimit` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:118` |
| `ProjectConfigurationService.findMissingField` | 1 | `ProjectConfigurationService.find(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:236` |
| `ProjectConfigurationService.map(…)` | 1 | `ProjectConfigurationService.buildProjectLimits` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:434` |
| `buildUnknownFormatMessage` | 1 | `map(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.constants.ts:17` |
| `flagResolutionError` | 1 | `InputError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.constants.ts:51` |
| `FlagResolutionService.resolveDestination` | 1 | `buildUndeclaredDestinationMessage` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:85` |
| `FlagResolutionService.resolveLimitOverrides` | 1 | `FlagResolutionService.resolveCount` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:197` |
| `FlagResolutionService.resolveLimits` | 1 | `FlagResolutionService.resolveReactLimits` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:277` |
| `FlagResolutionService.resolveSwitch` | 1 | `buildUnknownSwitchMessage` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:332` |
| `FlagResolutionService.resolveWrite` | 1 | `FlagResolutionService.resolveDestination` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:361` |
| `FlagResolutionService.resolveDirectories` | 1 | `FlagResolutionService.resolveList` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:396` |
| `RunPlanService.describeAcceptedCheckNames` | 1 | `RunPlanService.map(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:51` |
| `RunPlanService.validateCheckNames` | 1 | `RunPlanService.describeAcceptedCheckNames` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:88` |
| `RunPlanService.resolveDirectories` | 1 | `FlagResolutionService.resolveDirectories` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:232` |
| `ConfigurationService.configurationFileExists` | 1 | `ConfigurationFileService.configurationFileExists` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:56` |
| `ConfigurationService.hasProjectConfiguration` | 1 | `ProjectConfigurationService.hasProjectConfiguration` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:61` |
| `ConfigurationService.loadConfigurationFile` | 1 | `ConfigurationFileService.loadConfigurationFile` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:71` |
| `ConfigurationService.loadProjectConfigurations` | 1 | `ProjectConfigurationService.loadProjectConfigurations` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:78` |
| `ConfigurationService.parseCommaDelimitedOption` | 1 | `InputService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:88` |
| `ConfigurationService.parseOptionalOption` | 1 | `InputService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:93` |
| `ConfigurationService.prepareLookup` | 1 | `RunPlanService.prepareLookup` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:98` |
| `ConfigurationService.prepareRun` | 1 | `RunPlanService.prepareRun` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:110` |
| `ConfigurationService.promptForAutocompleteMultiselect` | 1 | `InputService.promptForAutocompleteMultiselect` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:118` |
| `ConfigurationService.promptForSelect` | 1 | `InputService.promptForSelect` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:127` |
| `ConfigurationService.requireConfigurationPath` | 1 | `InputService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:136` |
| `ConfigurationService.requireProjectConfigurationPath` | 1 | `InputService.requireProjectConfigurationPath` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:144` |
| `ConfigurationService.requireProjectTsconfigPath` | 1 | `InputService.requireProjectTsconfigPath` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:152` |
| `ConfigurationService.resolveConfiguration` | 1 | `ConfigurationFileService.resolveConfiguration` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:160` |
| `ConfigurationService.resolveDirectories` | 1 | `RunPlanService.resolveDirectories` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:167` |
| `ConfigurationService.resolveLimits` | 1 | `ProjectConfigurationService.resolveLimits` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:195` |
| `ConfigurationService.touchesFiles` | 1 | `RunPlanService.touchesFiles` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:202` |

</details>
<!-- callidescope:end -->
