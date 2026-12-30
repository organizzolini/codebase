<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/callidescope/callidescope-input`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 111 |
| Files | 29 |
| Calls traced | 144 |
| Call stacks | 5 |
| Deepest stack | 4 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 8 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `ConfigurationFileService.loadConfiguration`** — depth ≥ 4 · orphan-root

```text
🚀 ConfigurationFileService.loadConfiguration(args: LoadConfigurationArguments): Promise<ResolvedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:198]
   ↳ Loads and validates a configuration file.
  └─> ConfigurationFileService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedCallidescopeConfiguration> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:210]
     ↳ Loads a configuration, returning the authored object and the file it came from.
    └─> ConfigurationFileService.resolveConfigurationPath(configurationPath: string): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:99]
       ↳ Resolves a configuration path against the working directory, and nothing else.
      └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/callidescope/callidescope-interface/src/modules/callidescope-interface/callidescope-interface.constants.ts:77]
```

**2. `flatMap(…)`** — depth 3 · orphan-root

```text
🚀 flatMap(…)(…): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:161]
  └─> readPermittedNames(…): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:26]
     ↳ Names a field adds; member fields are dotted, as `write.markdown`.
    └─> map(…)([member]: [string, ProjectFieldPermission]): string [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:36]
```

**3. `InputService.suggest`** — depth 3 · orphan-root

```text
🚀 InputService.suggest(input: string): Promise<{ title: string; value: string; }[]> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:107]
  └─> InputService.completeSuggestions(args: { input: string; suggestions: readonly string[]; }): string[] [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:49]
     ↳ Narrows suggestions to those containing the typed text.
    └─> InputService.filter(…)(suggestion: string): boolean [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:54]
```

<details>
<summary>2 more call stacks</summary>

**4. `ConfigurationService.resolveConfiguration`** — depth 3 · orphan-root

```text
🚀 ConfigurationService.resolveConfiguration(configuration: CallidescopeConfiguration): ResolvedCallidescopeConfiguration [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:152]
   ↳ Fills in every field a configuration file may leave out.
  └─> ConfigurationFileService.resolveConfiguration(configuration: CallidescopeConfiguration): ResolvedCallidescopeConfiguration [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:238]
     ↳ Fills in every field a configuration may leave out. Also used by hosts that assemble a configuration object themselves.
    └─> ConfigurationFileService.resolveEntryPoints(…): ResolvedCallidescopeEntryPoints [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:112]
       ↳ Applies defaults to the entry-point rules. Defaulting the authored object once keeps one branch per option.
```

**5. `callbackSchema`** — depth 2 · orphan-root

```text
🚀 callbackSchema<TCallback>(): z.ZodType<TCallback> [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:40]
   ↳ Any function: Zod cannot describe callbacks, and parsing wraps them.
  └─> custom(…)(value: unknown): value is Function [projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:41]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `FlagResolutionService.resolveRunFlags` | 7 | `FlagResolutionService.resolveFormat`, `FlagResolutionService.resolveLimitOverrides`, `FlagResolutionService.resolveList`, `FlagResolutionService.resolveEntryPoints`, `FlagResolutionService.resolveExclude`, `FlagResolutionService.resolveLimits`, `FlagResolutionService.resolveWrite` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:400` |
| `ProjectConfigurationService.loadProjectConfigurations` | 6 | `ProjectConfigurationPathMissingError.constructor`, `ConfigurationService.configurationFileExists`, `ProjectConfigurationMissingError.constructor`, `ProjectConfigurationService.loadProjectConfiguration`, `ProjectConfigurationService.assertNoForbiddenFields`, `ProjectConfigurationService.assertComplete` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:335` |
| `ConfigurationFileService.resolveConfiguration` | 5 | `ConfigurationFileService.resolveEntryPoints`, `ConfigurationFileService.resolveExclude`, `ConfigurationFileService.resolveLimits`, `ConfigurationFileService.resolveJsonOutput`, `ConfigurationFileService.resolveMarkdownDestination` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:238` |

<details>
<summary>60 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ConfigurationFileService.loadConfigurationFile` | 4 | `ConfigurationFileService.resolveConfigurationPath`, `UnknownConfigurationFileTypeError.constructor`, `ConfigurationFileService.loadConfigurationModule`, `ConfigurationFileService.resolveConfiguration` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:210` |
| `InputService.promptForAutocompleteMultiselect` | 4 | `InputService.assertCanPrompt`, `InputService.map(…)`, `promptCancelledError`, `InputService.filter(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:96` |
| `InputService.promptForSelect` | 4 | `InputService.assertCanPrompt`, `InputService.map(…)`, `promptCancelledError`, `InputService.find(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:145` |
| `RunPlanService.readCheckNames` | 4 | `RunPlanService.describeAcceptedCheckNames`, `RunPlanService.filter(…)`, `RunPlanService.map(…)`, `RunPlanService.validateCheckNames` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:54` |
| `ProjectConfigurationService.resolveLimits` | 3 | `ProjectConfigurationService.buildWorkspaceLimits`, `ProjectConfigurationService.map(…)`, `ProjectConfigurationService.map(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:386` |
| `RunPlanService.prepareLookup` | 3 | `ConfigurationService.loadConfigurationFile`, `FlagResolutionService.resolveRunFlags`, `flagResolutionError` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:105` |
| `RunPlanService.prepareRun` | 3 | `RunPlanService.selectMode`, `ConfigurationService.loadConfigurationFile`, `FlagResolutionService.resolveRunFlags` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:154` |
| `RunPlanService.selectMode` | 3 | `RunPlanService.readCheckNames`, `RunPlanService.filter(…)`, `RunPlanService.map(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:229` |
| `readPermittedNames` | 2 | `map(…)`, `filter(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:26` |
| `InputService.assertCanPrompt` | 2 | `InputService.isAtTerminal`, `missingInputError` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:39` |
| `InputService.suggest` | 2 | `InputService.map(…)`, `InputService.completeSuggestions` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:107` |
| `InputService.requireConfigurationPath` | 2 | `InputService.parseOptionalOption`, `ConfigurationPathRequiredError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:178` |
| `InputService.requireProjectConfigurationPath` | 2 | `InputService.parseOptionalOption`, `ProjectConfigurationPathRequiredError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:194` |
| `InputService.requireProjectTsconfigPath` | 2 | `InputService.parseOptionalOption`, `ProjectTsconfigPathRequiredError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:210` |
| `ProjectConfigurationService.assertComplete` | 2 | `ProjectConfigurationService.findMissingField`, `ProjectConfigurationIncompleteError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:51` |
| `ProjectConfigurationService.assertNoForbiddenFields` | 2 | `ProjectConfigurationService.findForbiddenField`, `ProjectConfigurationFieldNotPermittedError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:70` |
| `ProjectConfigurationService.buildProjectLimits` | 2 | `ProjectConfigurationService.overrideLimit`, `ProjectConfigurationService.buildReactLimits` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:87` |
| `ProjectConfigurationService.buildWorkspaceLimits` | 2 | `ProjectConfigurationService.hasReactLimits`, `ProjectConfigurationService.buildReactLimits` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:149` |
| `ProjectConfigurationService.findForbiddenField` | 2 | `ProjectConfigurationService.findForbiddenMember`, `ProjectConfigurationService.readForbiddenField` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:178` |
| `ProjectConfigurationService.loadProjectConfiguration` | 2 | `ConfigurationService.loadConfigurationFile`, `ProjectConfigurationError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:282` |
| `FlagResolutionService.resolveCount` | 2 | `buildUndeclaredValueMessage`, `buildUnreadableCountMessage` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:51` |
| `FlagResolutionService.resolveEntryPoints` | 2 | `FlagResolutionService.resolveList`, `FlagResolutionService.resolveSwitch` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:115` |
| `FlagResolutionService.resolveFormat` | 2 | `FlagResolutionService.find(…)`, `buildUnknownFormatMessage` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:173` |
| `ConfigurationService.resolveFormatOption` | 2 | `InputService.isAtTerminal`, `ConfigurationService.promptForSelect` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:162` |
| `callbackSchema` | 1 | `custom(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:40` |
| `flatMap(…)` | 1 | `readPermittedNames` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.constants.ts:161` |
| `ConfigurationFileService.loadConfigurationModule` | 1 | `ConfigurationFileService.loadJsonConfiguration` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:62` |
| `ConfigurationFileService.resolveConfigurationPath` | 1 | `ConfigurationFileNotFoundError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:99` |
| `ConfigurationFileService.loadConfiguration` | 1 | `ConfigurationFileService.loadConfigurationFile` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/configuration-file/configuration-file.service.ts:198` |
| `missingInputError` | 1 | `InputError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.constants.ts:8` |
| `promptCancelledError` | 1 | `InputError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.constants.ts:14` |
| `InputService.completeSuggestions` | 1 | `InputService.filter(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:49` |
| `InputService.parseCommaDelimitedOption` | 1 | `InputService.map(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/input/input.service.ts:76` |
| `ProjectConfigurationService.buildReactLimits` | 1 | `ProjectConfigurationService.overrideLimit` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:117` |
| `ProjectConfigurationService.findMissingField` | 1 | `ProjectConfigurationService.find(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:235` |
| `ProjectConfigurationService.map(…)` | 1 | `ProjectConfigurationService.buildProjectLimits` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/project-configuration/project-configuration.service.ts:391` |
| `buildUnknownFormatMessage` | 1 | `map(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.constants.ts:17` |
| `flagResolutionError` | 1 | `InputError.constructor` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.constants.ts:51` |
| `FlagResolutionService.resolveDestination` | 1 | `buildUndeclaredDestinationMessage` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:87` |
| `FlagResolutionService.resolveLimitOverrides` | 1 | `FlagResolutionService.resolveCount` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:198` |
| `FlagResolutionService.resolveLimits` | 1 | `FlagResolutionService.resolveReactLimits` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:278` |
| `FlagResolutionService.resolveSwitch` | 1 | `buildUnknownSwitchMessage` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:333` |
| `FlagResolutionService.resolveWrite` | 1 | `FlagResolutionService.resolveDestination` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.service.ts:362` |
| `RunPlanService.describeAcceptedCheckNames` | 1 | `RunPlanService.map(…)` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:47` |
| `RunPlanService.validateCheckNames` | 1 | `RunPlanService.describeAcceptedCheckNames` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/modules/run-plan/run-plan.service.ts:83` |
| `ConfigurationService.configurationFileExists` | 1 | `ConfigurationFileService.configurationFileExists` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:55` |
| `ConfigurationService.loadConfigurationFile` | 1 | `ConfigurationFileService.loadConfigurationFile` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:63` |
| `ConfigurationService.loadProjectConfigurations` | 1 | `ProjectConfigurationService.loadProjectConfigurations` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:70` |
| `ConfigurationService.parseCommaDelimitedOption` | 1 | `InputService.parseCommaDelimitedOption` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:80` |
| `ConfigurationService.parseOptionalOption` | 1 | `InputService.parseOptionalOption` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:85` |
| `ConfigurationService.prepareLookup` | 1 | `RunPlanService.prepareLookup` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:90` |
| `ConfigurationService.prepareRun` | 1 | `RunPlanService.prepareRun` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:102` |
| `ConfigurationService.promptForAutocompleteMultiselect` | 1 | `InputService.promptForAutocompleteMultiselect` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:110` |
| `ConfigurationService.promptForSelect` | 1 | `InputService.promptForSelect` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:119` |
| `ConfigurationService.requireConfigurationPath` | 1 | `InputService.requireConfigurationPath` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:128` |
| `ConfigurationService.requireProjectConfigurationPath` | 1 | `InputService.requireProjectConfigurationPath` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:136` |
| `ConfigurationService.requireProjectTsconfigPath` | 1 | `InputService.requireProjectTsconfigPath` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:144` |
| `ConfigurationService.resolveConfiguration` | 1 | `ConfigurationFileService.resolveConfiguration` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:152` |
| `ConfigurationService.resolveLimits` | 1 | `ProjectConfigurationService.resolveLimits` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:179` |
| `ConfigurationService.touchesFiles` | 1 | `RunPlanService.touchesFiles` | `projects/ic-suite/callidescope/callidescope-input/src/modules/configuration/configuration.service.ts:186` |

</details>
<!-- callidescope:end -->
