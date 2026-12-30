<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codometer/codometer-input`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 90 |
| Files | 22 |
| Calls traced | 80 |
| Call stacks | 18 |
| Deepest stack | 9 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 9 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `ConfigurationService.loadConfiguration`** — depth ≥ 9 · exported

```text
🚀 ConfigurationService.loadConfiguration(args: LoadConfigurationArguments): Promise<ResolvedCodometerConfiguration> [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:70]
   ↳ Loads and validates the configuration file at a required path. No ancestor is searched and no default is assumed.
  └─> ConfigurationService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedConfiguration> [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:81]
     ↳ Loads a configuration and returns the absolute path of the file that answered, for attribution.
    └─> ConfigurationService.resolveConfiguration(configuration: CodometerConfiguration): ResolvedCodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:130]
       ↳ Fills in every field a configuration file may leave out.
      └─> ConfigurationResolverService.resolveConfiguration(configuration: CodometerConfiguration): ResolvedCodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:358]
         ↳ Fills in every field a configuration file may leave out, so a host's own object takes the same shape.
        └─> ConfigurationResolverService.resolveLimits(limits: CodometerLimit[] | undefined): ResolvedCodometerLimit[] [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:275]
           ↳ Gives every limit its severity and a numeric value. Which metric it lands on is decided at measurement.
          └─> ConfigurationResolverService.map(…)(…): { label: string | undefined; metric: string; severity: CodometerSeverity; value: number; } [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:278]
            └─> ConfigurationResolverService.parseLimitValue(limit: CodometerLimit): number [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:98]
               ↳ Reads a limit's value, in decimal units when written as text. Anything unreadable is refused, not coerced to zero.
              └─> ConfigurationResolverService.parseLimitValueText(metric: string, text: string): number [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:113]
                 ↳ Reads a limit written as text, unit included. The rounding keeps `"0.1 KB"` from arriving as a float artifact.
                └─> InvalidLimitValueError.constructor(metric: string, value: string): InvalidLimitValueError [projects/ic-suite/codometer/codometer-interface/src/modules/codometer-interface/codometer-interface.constants.ts:40]
```

**2. `ConfigurationService.loadConfigurationFile`** — depth ≥ 8 · exported

```text
🚀 ConfigurationService.loadConfigurationFile(args: LoadConfigurationArguments): Promise<LoadedConfiguration> [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:81]
   ↳ Loads a configuration and returns the absolute path of the file that answered, for attribution.
  └─> ConfigurationService.resolveConfiguration(configuration: CodometerConfiguration): ResolvedCodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:130]
     ↳ Fills in every field a configuration file may leave out.
    └─> ConfigurationResolverService.resolveConfiguration(configuration: CodometerConfiguration): ResolvedCodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:358]
       ↳ Fills in every field a configuration file may leave out, so a host's own object takes the same shape.
      └─> ConfigurationResolverService.resolveLimits(limits: CodometerLimit[] | undefined): ResolvedCodometerLimit[] [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:275]
         ↳ Gives every limit its severity and a numeric value. Which metric it lands on is decided at measurement.
        └─> ConfigurationResolverService.map(…)(…): { label: string | undefined; metric: string; severity: CodometerSeverity; value: number; } [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:278]
          └─> ConfigurationResolverService.parseLimitValue(limit: CodometerLimit): number [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:98]
             ↳ Reads a limit's value, in decimal units when written as text. Anything unreadable is refused, not coerced to zero.
            └─> ConfigurationResolverService.parseLimitValueText(metric: string, text: string): number [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:113]
               ↳ Reads a limit written as text, unit included. The rounding keeps `"0.1 KB"` from arriving as a float artifact.
              └─> InvalidLimitValueError.constructor(metric: string, value: string): InvalidLimitValueError [projects/ic-suite/codometer/codometer-interface/src/modules/codometer-interface/codometer-interface.constants.ts:40]
```

**3. `ConfigurationService.resolveConfiguration`** — depth ≥ 7 · exported

```text
🚀 ConfigurationService.resolveConfiguration(configuration: CodometerConfiguration): ResolvedCodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:130]
   ↳ Fills in every field a configuration file may leave out.
  └─> ConfigurationResolverService.resolveConfiguration(configuration: CodometerConfiguration): ResolvedCodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:358]
     ↳ Fills in every field a configuration file may leave out, so a host's own object takes the same shape.
    └─> ConfigurationResolverService.resolveLimits(limits: CodometerLimit[] | undefined): ResolvedCodometerLimit[] [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:275]
       ↳ Gives every limit its severity and a numeric value. Which metric it lands on is decided at measurement.
      └─> ConfigurationResolverService.map(…)(…): { label: string | undefined; metric: string; severity: CodometerSeverity; value: number; } [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:278]
        └─> ConfigurationResolverService.parseLimitValue(limit: CodometerLimit): number [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:98]
           ↳ Reads a limit's value, in decimal units when written as text. Anything unreadable is refused, not coerced to zero.
          └─> ConfigurationResolverService.parseLimitValueText(metric: string, text: string): number [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:113]
             ↳ Reads a limit written as text, unit included. The rounding keeps `"0.1 KB"` from arriving as a float artifact.
            └─> InvalidLimitValueError.constructor(metric: string, value: string): InvalidLimitValueError [projects/ic-suite/codometer/codometer-interface/src/modules/codometer-interface/codometer-interface.constants.ts:40]
```

<details>
<summary>15 more call stacks</summary>

**4. `ConfigurationService.selectMode`** — depth 6 · exported

```text
🚀 ConfigurationService.selectMode(options: MeasureCommandOptions): ModeSelection [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:152]
   ↳ Reads the flags into what the run writes and what it fails on.
  └─> ConfigurationFlagsService.selectMode(options: MeasureCommandOptions): ModeSelection [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:156]
     ↳ Reads the flags into what the run writes and gates. `--check reports` is refused with `--output-*`, as a fresh report…
    └─> ConfigurationFlagsService.readCheckNames(value: string | true | undefined, errors: string[]): Set<string> [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:47]
       ↳ Reads `--check` into the set of checks to fail on.
      └─> ConfigurationFlagsService.validateCheckNames(names: string[], errors: string[]): Set<string> [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:76]
         ↳ Keeps the names `--check` knows and complains about the rest.
        └─> ConfigurationFlagsService.describeAcceptedCheckNames(problem: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:37]
           ↳ States what `--check` accepts, in front of whatever went wrong.
          └─> ConfigurationFlagsService.map(…)(name: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:38]
```

**5. `ConfigurationService.parseConfiguration`** — depth ≥ 4 · exported

```text
🚀 ConfigurationService.parseConfiguration(configuration: unknown): CodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:99]
   ↳ Validates a configuration object, refusing it in prose rather than JSON.
  └─> ConfigurationResolverService.parseConfiguration(configuration: unknown): CodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:351]
     ↳ Validates a configuration object, refusing it in prose rather than in JSON.
    └─> ConfigurationResolverService.parseConfigurationInternal(configuration: unknown): CodometerConfiguration [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:83]
       ↳ Validates a configuration object, refusing it in prose. Loaded files and the empty stand-in fail identically.
      └─> InvalidConfigurationError.constructor(…): InvalidConfigurationError [projects/ic-suite/codometer/codometer-interface/src/modules/codometer-interface/codometer-interface.constants.ts:19]
```

**6. `ConfigurationService.parseDirectoryOption`** — depth 4 · exported

```text
🚀 ConfigurationService.parseDirectoryOption(value: unknown): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:109]
   ↳ Reads a directory option, falling back to the working directory.
  └─> ConfigurationFlagsService.parseDirectoryOption(value: unknown): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:105]
     ↳ Reads a directory option, falling back to the process's working directory as it stands when read.
    └─> ConfigurationFlagsService.parseDefaultedOption(value: unknown, fallback: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:98]
       ↳ Reads an option, returning `fallback` when it was left off. Each command chooses its own fallback.
      └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
         ↳ Reads an option that carries text.
```

**7. `ConfigurationService.parseDefaultedOption`** — depth 3 · exported

```text
🚀 ConfigurationService.parseDefaultedOption(value: unknown, fallback: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:104]
   ↳ Reads an option that carries a default when it was left off.
  └─> ConfigurationFlagsService.parseDefaultedOption(value: unknown, fallback: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:98]
     ↳ Reads an option, returning `fallback` when it was left off. Each command chooses its own fallback.
    └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
       ↳ Reads an option that carries text.
```

**8. `ConfigurationService.requireConfigurationPath`** — depth ≥ 3 · exported

```text
🚀 ConfigurationService.requireConfigurationPath(value: string | undefined, surface: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:119]
   ↳ Returns the configuration path a run named, or refuses a run naming none.
  └─> ConfigurationFlagsService.requireConfigurationPath(value: string | undefined, surface: string): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:119]
     ↳ Returns the configuration path a run was given, or throws naming `surface`, the flag that should have carried it.
    └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/codometer/codometer-interface/src/modules/codometer-interface/codometer-interface.constants.ts:318]
```

**9. `ConfigurationService.resolveFormat`** — depth 3 · exported

```text
🚀 ConfigurationService.resolveFormat(…): "json" | "markdown" | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:139]
   ↳ Reads `--format` into what the run prints, or the configured format.
  └─> ConfigurationFlagsService.resolveFormat(…): "json" | "markdown" | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:133]
     ↳ Reads `--format`, falling back to the configuration's `format` when left off. Never inferred from other flags.
    └─> ConfigurationFlagsService.find(…)(name: "json" | "markdown"): boolean [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:142]
```

**10. `superRefine(…)`** — depth 3 · orphan-root

```text
🚀 superRefine(…)(…): void [projects/ic-suite/codometer/codometer-input/src/modules/configuration/changes-schema.constants.ts:133]
  └─> describeSelectorProblems(type: CodometerChangeType): string[] [projects/ic-suite/codometer/codometer-input/src/modules/configuration/changes-schema.constants.ts:87]
     ↳ Says which of a type's selectors `esquery` cannot read.
    └─> flatMap(…)(this: undefined, [field, selector]: (string | undefined)[]): string[] [projects/ic-suite/codometer/codometer-input/src/modules/configuration/changes-schema.constants.ts:95]
```

**11. `superRefine(…)`** — depth 3 · orphan-root

```text
🚀 superRefine(…)(…): void [projects/ic-suite/codometer/codometer-input/src/modules/configuration/changes-schema.constants.ts:157]
  └─> find(…)(type: CodometerChangeType, index: number): boolean [projects/ic-suite/codometer/codometer-input/src/modules/configuration/changes-schema.constants.ts:159]
    └─> findIndex(…)(other: CodometerChangeType): boolean [projects/ic-suite/codometer/codometer-input/src/modules/configuration/changes-schema.constants.ts:160]
```

**12. `superRefine(…)`** — depth 3 · orphan-root

```text
🚀 superRefine(…)(…): void [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:221]
  └─> find(…)(output: CodometerJsonOutput | CodometerMarkdownOutput, index: number): boolean [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:223]
    └─> findIndex(…)(other: CodometerJsonOutput | CodometerMarkdownOutput): boolean [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:224]
```

**13. `ConfigurationService.parseOptionalOption`** — depth 2 · exported

```text
🚀 ConfigurationService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:114]
   ↳ Reads an option that carries text, or nothing at all.
  └─> ConfigurationFlagsService.parseOptionalOption(value: unknown): string | undefined [projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:112]
     ↳ Reads an option that carries text.
```

**14. `callbackSchema`** — depth 2 · orphan-root

```text
🚀 callbackSchema<CallbackType>(): z.ZodType<CallbackType> [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:39]
   ↳ Accepts a configured callback, checked only for being a function.
  └─> custom(…)(value: unknown): value is Function [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:40]
```

**15. `superRefine(…)`** — depth 2 · orphan-root

```text
🚀 superRefine(…)(…): void [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:125]
  └─> some(…)(pattern: string): boolean [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:127]
```

**16. `refine(…)`** — depth 2 · orphan-root

```text
🚀 refine(…)(statistics: CodometerCustomStatistic[]): boolean [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:178]
  └─> map(…)(statistic: CodometerCustomStatistic): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:179]
```

**17. `refine(…)`** — depth 2 · orphan-root

```text
🚀 refine(…)(inputs: CodometerInput[]): boolean [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:194]
  └─> map(…)(input: CodometerInput): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:195]
```

**18. `superRefine(…)`** — depth 2 · orphan-root

```text
🚀 superRefine(…)(…): void [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:239]
  └─> map(…)(statistic: CodometerCustomStatistic): string [projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:241]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ConfigurationResolverService.resolveConfiguration` | 5 | `ConfigurationResolverService.resolveCustomStatistics`, `ConfigurationResolverService.resolveChanges`, `ConfigurationResolverService.resolveInputs`, `ConfigurationResolverService.resolveLimits`, `ConfigurationResolverService.resolveOutputs` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:358` |
| `superRefine(…)` | 4 | `describeMatchProblems`, `describeFieldProblems`, `describeDeclarationProblems`, `describeSelectorProblems` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/changes-schema.constants.ts:133` |
| `ConfigurationFlagsService.readCheckNames` | 4 | `ConfigurationFlagsService.describeAcceptedCheckNames`, `ConfigurationFlagsService.filter(…)`, `ConfigurationFlagsService.map(…)`, `ConfigurationFlagsService.validateCheckNames` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:47` |

<details>
<summary>50 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ConfigurationService.loadConfigurationFile` | 4 | `ConfigurationLoaderService.load`, `ConfigurationService.resolveConfiguration`, `ConfigurationService.parseConfiguration`, `ConfigurationService.nameFile` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:81` |
| `ConfigurationLoaderService.load` | 3 | `ConfigurationLoaderService.resolveConfigurationPath`, `UnknownConfigurationFileTypeError.constructor`, `ConfigurationLoaderService.loadConfigurationModule` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:109` |
| `ConfigurationResolverService.resolveInput` | 3 | `ConfigurationResolverService.map(…)`, `ConfigurationResolverService.filter(…)`, `ConfigurationResolverService.filter(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:222` |
| `describeSelectorProblems` | 2 | `flatMap(…)`, `map(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/changes-schema.constants.ts:87` |
| `ConfigurationFlagsService.resolveFormat` | 2 | `ConfigurationFlagsService.find(…)`, `ConfigurationFlagsService.map(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:133` |
| `ConfigurationLoaderService.loadConfigurationModule` | 2 | `ConfigurationLoaderService.loadJsonConfiguration`, `ConfigurationLoaderService.readDefaultExport` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:38` |
| `ConfigurationResolverService.parseLimitValue` | 2 | `ConfigurationResolverService.parseLimitValueText`, `InvalidLimitValueError.constructor` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:98` |
| `ConfigurationResolverService.resolveChangeType` | 2 | `ConfigurationResolverService.findChangeItemSource`, `ConfigurationResolverService.resolveChangeName` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:158` |
| `ConfigurationResolverService.resolveInputs` | 2 | `ConfigurationResolverService.some(…)`, `ConfigurationResolverService.map(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:245` |
| `ConfigurationResolverService.map(…)` | 2 | `ConfigurationResolverService.resolveJsonOutput`, `ConfigurationResolverService.resolveMarkdownOutput` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:309` |
| `ConfigurationResolverService.selectCustomStatistics` | 2 | `ConfigurationResolverService.map(…)`, `ConfigurationResolverService.flatMap(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:333` |
| `superRefine(…)` | 1 | `find(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/changes-schema.constants.ts:157` |
| `find(…)` | 1 | `findIndex(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/changes-schema.constants.ts:159` |
| `callbackSchema` | 1 | `custom(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:39` |
| `superRefine(…)` | 1 | `some(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:125` |
| `refine(…)` | 1 | `map(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:178` |
| `refine(…)` | 1 | `map(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:194` |
| `superRefine(…)` | 1 | `find(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:221` |
| `find(…)` | 1 | `findIndex(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:223` |
| `superRefine(…)` | 1 | `map(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration-schema.constants.ts:239` |
| `ConfigurationFlagsService.describeAcceptedCheckNames` | 1 | `ConfigurationFlagsService.map(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:37` |
| `ConfigurationFlagsService.validateCheckNames` | 1 | `ConfigurationFlagsService.describeAcceptedCheckNames` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:76` |
| `ConfigurationFlagsService.parseDefaultedOption` | 1 | `ConfigurationFlagsService.parseOptionalOption` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:98` |
| `ConfigurationFlagsService.parseDirectoryOption` | 1 | `ConfigurationFlagsService.parseDefaultedOption` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:105` |
| `ConfigurationFlagsService.requireConfigurationPath` | 1 | `ConfigurationPathRequiredError.constructor` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:119` |
| `ConfigurationFlagsService.selectMode` | 1 | `ConfigurationFlagsService.readCheckNames` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-flags/configuration-flags.service.ts:156` |
| `ConfigurationLoaderService.resolveConfigurationPath` | 1 | `ConfigurationFileNotFoundError.constructor` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:94` |
| `ConfigurationResolverService.parseConfigurationInternal` | 1 | `InvalidConfigurationError.constructor` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:83` |
| `ConfigurationResolverService.parseLimitValueText` | 1 | `InvalidLimitValueError.constructor` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:113` |
| `ConfigurationResolverService.resolveChanges` | 1 | `ConfigurationResolverService.map(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:147` |
| `ConfigurationResolverService.map(…)` | 1 | `ConfigurationResolverService.resolveChangeType` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:151` |
| `ConfigurationResolverService.resolveCustomStatistics` | 1 | `ConfigurationResolverService.map(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:181` |
| `ConfigurationResolverService.map(…)` | 1 | `ConfigurationResolverService.resolveTreeSelector` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:186` |
| `ConfigurationResolverService.map(…)` | 1 | `ConfigurationResolverService.resolveInput` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:256` |
| `ConfigurationResolverService.resolveJsonOutput` | 1 | `ConfigurationResolverService.selectCustomStatistics` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:260` |
| `ConfigurationResolverService.resolveLimits` | 1 | `ConfigurationResolverService.map(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:275` |
| `ConfigurationResolverService.map(…)` | 1 | `ConfigurationResolverService.parseLimitValue` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:278` |
| `ConfigurationResolverService.resolveMarkdownOutput` | 1 | `ConfigurationResolverService.selectCustomStatistics` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:287` |
| `ConfigurationResolverService.resolveOutputs` | 1 | `ConfigurationResolverService.map(…)` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:305` |
| `ConfigurationResolverService.parseConfiguration` | 1 | `ConfigurationResolverService.parseConfigurationInternal` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/modules/configuration-resolver/configuration-resolver.service.ts:351` |
| `ConfigurationService.nameFile` | 1 | `InvalidConfigurationError.constructor` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:49` |
| `ConfigurationService.loadConfiguration` | 1 | `ConfigurationService.loadConfigurationFile` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:70` |
| `ConfigurationService.parseConfiguration` | 1 | `ConfigurationResolverService.parseConfiguration` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:99` |
| `ConfigurationService.parseDefaultedOption` | 1 | `ConfigurationFlagsService.parseDefaultedOption` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:104` |
| `ConfigurationService.parseDirectoryOption` | 1 | `ConfigurationFlagsService.parseDirectoryOption` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:109` |
| `ConfigurationService.parseOptionalOption` | 1 | `ConfigurationFlagsService.parseOptionalOption` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:114` |
| `ConfigurationService.requireConfigurationPath` | 1 | `ConfigurationFlagsService.requireConfigurationPath` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:119` |
| `ConfigurationService.resolveConfiguration` | 1 | `ConfigurationResolverService.resolveConfiguration` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:130` |
| `ConfigurationService.resolveFormat` | 1 | `ConfigurationFlagsService.resolveFormat` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:139` |
| `ConfigurationService.selectMode` | 1 | `ConfigurationFlagsService.selectMode` | `projects/ic-suite/codometer/codometer-input/src/modules/configuration/configuration.service.ts:152` |

</details>
<!-- callidescope:end -->
