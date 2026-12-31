<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/conformetry/conformetry-input`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 79 |
| Files | 23 |
| Calls traced | 71 |
| Call stacks | 15 |
| Deepest stack | 8 |
| Stacks through recursion | 0 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 14 |
| `maximumCallableBreadth` | 5 |

### Call stacks (depth)

**1. `ConfigurationService.resolveGeneratorInputs`** — depth ≥ 8 · exported

```text
🚀 ConfigurationService.resolveGeneratorInputs(args: ResolveGeneratorInputsArguments): Promise<Record<string, string>> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:205]
   ↳ Resolves generator inputs from raw command-line arguments.
  └─> InputService.resolveGeneratorInputs(args: ResolveGeneratorInputsArguments): Promise<Record<string, string>> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:126]
     ↳ Resolves a generator's inputs from raw command-line arguments, prompting for a missing one.
    └─> InputService.acceptProvidedValue(args: { input: SchemaInput; value: string; }): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:36]
       ↳ Validates a value the caller already had, throwing if it is invalid.
      └─> InputSchemaService.validateValue(args: { input: SchemaInput; value: unknown; }): string | true [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:192]
         ↳ Validates a value, returning `true` or the reason it failed. An empty value fails only when the input is required.
        └─> InputSchemaService.validateEnum(args: { input: SchemaInput; value: string; }): string | true [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:44]
           ↳ Validates a value against a schema `enum`, when one is declared.
          └─> InputSchemaService.readEnumValues(propertySchema: unknown): string[] [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:158]
             ↳ Reads the string members of a schema `enum`.
            └─> InputSchemaService.readSchemaProperty(propertySchema: unknown, key: string): unknown [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:31]
               ↳ Reads one property off a schema fragment when it is an object.
              └─> InputSchemaService.find(…)([entryKey]: [string, any]): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:36]
```

**2. `InputPromptingService.validate`** — depth 6 · orphan-root

```text
🚀 InputPromptingService.validate(value: unknown): string | true [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:89]
  └─> InputSchemaService.validateValue(args: { input: SchemaInput; value: unknown; }): string | true [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:192]
     ↳ Validates a value, returning `true` or the reason it failed. An empty value fails only when the input is required.
    └─> InputSchemaService.validateEnum(args: { input: SchemaInput; value: string; }): string | true [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:44]
       ↳ Validates a value against a schema `enum`, when one is declared.
      └─> InputSchemaService.readEnumValues(propertySchema: unknown): string[] [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:158]
         ↳ Reads the string members of a schema `enum`.
        └─> InputSchemaService.readSchemaProperty(propertySchema: unknown, key: string): unknown [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:31]
           ↳ Reads one property off a schema fragment when it is an object.
          └─> InputSchemaService.find(…)([entryKey]: [string, any]): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:36]
```

**3. `ConfigurationService.promptForTemplate`** — depth 4 · exported

```text
🚀 ConfigurationService.promptForTemplate(…): Promise<string | undefined> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:164]
   ↳ Asks which single template to run, filtering as the caller types.
  └─> InputPromptingService.promptForTemplate(templates: readonly TemplateChoice[]): Promise<string | undefined> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:101]
     ↳ Asks which single template to run, with autocomplete since template names are long.
    └─> InputPromptingService.map(…)(…): { description?: string; title: string; value: string; } [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:105]
      └─> InputPromptingService.describeChoice(…): { description?: string; title: string; value: string; } [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:45]
         ↳ Renders one template as a choice, omitting an absent description.
```

<details>
<summary>12 more call stacks</summary>

**4. `ConfigurationService.promptForTemplates`** — depth 4 · exported

```text
🚀 ConfigurationService.promptForTemplates(…): Promise<string[] | undefined> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:171]
   ↳ Asks which templates to narrow a run to.
  └─> InputPromptingService.promptForTemplates(templates: readonly TemplateChoice[]): Promise<string[] | undefined> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:120]
     ↳ Asks which templates to narrow a run to, offering the `all` sentinel alongside them.
    └─> InputPromptingService.map(…)(…): { description?: string; title: string; value: string; } [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:130]
      └─> InputPromptingService.describeChoice(…): { description?: string; title: string; value: string; } [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:45]
         ↳ Renders one template as a choice, omitting an absent description.
```

**5. `ConfigurationService.loadConformetryConfiguration`** — depth ≥ 3 · exported

```text
🚀 ConfigurationService.loadConformetryConfiguration(configurationPath: string): Promise<ConformetryConfiguration> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:118]
   ↳ Loads, validates, and normalizes a conformetry configuration file.
  └─> ConfigurationService.loadConfigurationModule(args: { configurationPath: string; extension: string; }): Promise<unknown> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:58]
     ↳ Loads a config module, choosing the reader by extension.
    └─> ConfigurationService.loadJsonConfiguration(args: { configurationPath: string; extension: string; }): Promise<unknown> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:81]
       ↳ Reads a JSON or JSONC config file.
```

**6. `ConfigurationService.parseCommaDelimitedOption`** — depth 3 · exported

```text
🚀 ConfigurationService.parseCommaDelimitedOption(args: Parameters<InputService["parseCommaDelimitedOption"]>[0]): string[] [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:145]
   ↳ Splits a comma-delimited filter option into its values.
  └─> InputService.parseCommaDelimitedOption(args: { optionName: string; value: string; }): string[] [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:74]
     ↳ Splits a comma-delimited filter option into its values, rejecting a list of none.
    └─> InputService.filter(…)(item: string): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:81]
```

**7. `ConfigurationService.parseThresholdOption`** — depth 3 · exported

```text
🚀 ConfigurationService.parseThresholdOption(value: string): number [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:159]
   ↳ Parses a threshold option as a ratio from 0 to 1.
  └─> InputService.parseThresholdOption(value: string): number [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:109]
     ↳ Parses a threshold option as a ratio from 0 to 1.
    └─> InputService.parseRequiredOption(args: { optionName: string; value: string; }): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:91]
       ↳ Trims a required string option, rejecting blank values.
```

**8. `assertNoCollisions`** — depth ≥ 3 · orphan-root

```text
🚀 assertNoCollisions(…): void [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:114]
   ↳ Fails when two generators would answer to the same thing.
  └─> findDuplicates(…): { message: string; path: (number | string)[]; }[] [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:33]
     ↳ Reports every key more than one generator claims.
    └─> map(…)(…): { message: string; path: number[]; } [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:55]
```

**9. `missingInputError`** — depth ≥ 2 · exported

```text
🚀 missingInputError(inputName: string): InputError [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:208]
   ↳ Input needing a terminal; piped stdin would hang the prompt.
  └─> InputError.constructor(message: string): InputError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:37]
```

**10. `missingDirectoryError`** — depth ≥ 2 · exported

```text
🚀 missingDirectoryError(args: { generatorName: string | undefined; hint?: string; }): InputError [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:214]
   ↳ Refuses a run with no output directory, for both hosts.
  └─> InputError.constructor(message: string): InputError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:37]
```

**11. `ConfigurationService.describeInputs`** — depth 2 · exported

```text
🚀 ConfigurationService.describeInputs(…): { optionalNames: string[]; properties: Record<string, ConformetryGeneratorInputDefinition>; requiredNames: string[]; } [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:102]
   ↳ Splits a generator's inputs into required names, optional names, and plain fragments.
  └─> InputSchemaService.describeInputs(…): { optionalNames: string[]; properties: Record<string, ConformetryGeneratorInputDefinition>; requiredNames: string[]; } [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:132]
     ↳ Splits a generator's inputs into required names, optional names, and plain fragments.
```

**12. `ConfigurationService.isAtTerminal`** — depth 2 · exported

```text
🚀 ConfigurationService.isAtTerminal(): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:109]
   ↳ Whether anybody is there to answer a question.
  └─> InputPromptingService.isAtTerminal(): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:66]
     ↳ Whether anybody is there to answer a question. `isTTY` is tested as falsy: it is `undefined` off a terminal, despite…
```

**13. `ConfigurationService.parseRequiredOption`** — depth 2 · exported

```text
🚀 ConfigurationService.parseRequiredOption(args: Parameters<InputService["parseRequiredOption"]>[0]): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:152]
   ↳ Trims a required string option, rejecting blank values.
  └─> InputService.parseRequiredOption(args: { optionName: string; value: string; }): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:91]
     ↳ Trims a required string option, rejecting blank values.
```

**14. `ConfigurationService.requireConfigurationPath`** — depth ≥ 2 · exported

```text
🚀 ConfigurationService.requireConfigurationPath(value: string | undefined, surface: string): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:182]
   ↳ Returns the configuration path, or throws when it is absent or blank. `surface` names where the path was expected.
  └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:19]
```

**15. `generatorHookSchema`** — depth 2 · orphan-root

```text
🚀 generatorHookSchema(hookName: string): z.ZodType<GeneratorHook> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:26]
   ↳ A function hook; Zod can only check it is callable.
  └─> custom(…)(value: unknown): value is Function [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:27]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `InputService.resolveGeneratorInputs` | 5 | `InputOptionsService.collectGeneratorInputs`, `InputSchemaService.readPropertyNames`, `InputSchemaService.describeInput`, `InputService.acceptProvidedValue`, `InputService.resolveMissingValue` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:126` |
| `ConfigurationService.loadConformetryConfiguration` | 5 | `ConfigurationService.resolveConfigurationPath`, `UnknownConfigurationFileTypeError.constructor`, `ConfigurationService.loadConfigurationModule`, `InvalidConfigurationError.constructor`, `ConfigurationService.describeError` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:118` |
| `InputPromptingService.promptForInput` | 4 | `InputPromptingService.assertCanPrompt`, `InputSchemaService.readEnumValues`, `InputPromptingService.map(…)`, `InputSchemaService.readPromptMessage` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:74` |

<details>
<summary>37 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `findReservedNames` | 3 | `map(…)`, `filter(…)`, `map(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:66` |
| `findUnusableNames` | 3 | `map(…)`, `filter(…)`, `map(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:81` |
| `assertNoCollisions` | 3 | `findDuplicates`, `findUnusableNames`, `findReservedNames` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:114` |
| `InputSchemaService.validateValue` | 3 | `InputSchemaService.validateEnum`, `InputSchemaService.validateLength`, `InputSchemaService.validatePattern` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:192` |
| `InputOptionsService.collectOneInput` | 3 | `InputOptionsService.readOptionName`, `InputOptionsService.resolvePropertyName`, `InputOptionsService.readOptionValue` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/modules/input-options/input-options.service.ts:34` |
| `findDuplicates` | 2 | `map(…)`, `filter(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:33` |
| `InputSchemaService.readEnumValues` | 2 | `InputSchemaService.readSchemaProperty`, `InputSchemaService.filter(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:158` |
| `InputPromptingService.assertCanPrompt` | 2 | `InputPromptingService.isAtTerminal`, `missingInputError` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:38` |
| `InputPromptingService.promptForTemplates` | 2 | `InputPromptingService.map(…)`, `InputPromptingService.filter(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:120` |
| `InputService.resolveMissingValue` | 2 | `InputPromptingService.promptForInput`, `InputSchemaService.validateValue` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:54` |
| `InputService.parseCommaDelimitedOption` | 2 | `InputService.filter(…)`, `InputService.map(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:74` |
| `ConfigurationService.loadConfigurationModule` | 2 | `ConfigurationService.loadJsonConfiguration`, `ConfigurationService.readDefaultExport` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:58` |
| `generatorHookSchema` | 1 | `custom(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:26` |
| `missingInputError` | 1 | `InputError.constructor` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:208` |
| `missingDirectoryError` | 1 | `InputError.constructor` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:214` |
| `InputSchemaService.readSchemaProperty` | 1 | `InputSchemaService.find(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:31` |
| `InputSchemaService.validateEnum` | 1 | `InputSchemaService.readEnumValues` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:44` |
| `InputSchemaService.validateLength` | 1 | `InputSchemaService.readSchemaProperty` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:58` |
| `InputSchemaService.validatePattern` | 1 | `InputSchemaService.readSchemaProperty` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:90` |
| `InputSchemaService.readPromptMessage` | 1 | `InputSchemaService.readSchemaProperty` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:171` |
| `InputPromptingService.validate` | 1 | `InputSchemaService.validateValue` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:89` |
| `InputPromptingService.promptForTemplate` | 1 | `InputPromptingService.map(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:101` |
| `InputPromptingService.map(…)` | 1 | `InputPromptingService.describeChoice` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:105` |
| `InputPromptingService.map(…)` | 1 | `InputPromptingService.describeChoice` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:130` |
| `InputOptionsService.resolvePropertyName` | 1 | `InputOptionsService.find(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/modules/input-options/input-options.service.ts:99` |
| `InputOptionsService.collectGeneratorInputs` | 1 | `InputOptionsService.collectOneInput` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/modules/input-options/input-options.service.ts:118` |
| `InputService.acceptProvidedValue` | 1 | `InputSchemaService.validateValue` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:36` |
| `InputService.parseThresholdOption` | 1 | `InputService.parseRequiredOption` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:109` |
| `ConfigurationService.describeInputs` | 1 | `InputSchemaService.describeInputs` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:102` |
| `ConfigurationService.isAtTerminal` | 1 | `InputPromptingService.isAtTerminal` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:109` |
| `ConfigurationService.parseCommaDelimitedOption` | 1 | `InputService.parseCommaDelimitedOption` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:145` |
| `ConfigurationService.parseRequiredOption` | 1 | `InputService.parseRequiredOption` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:152` |
| `ConfigurationService.parseThresholdOption` | 1 | `InputService.parseThresholdOption` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:159` |
| `ConfigurationService.promptForTemplate` | 1 | `InputPromptingService.promptForTemplate` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:164` |
| `ConfigurationService.promptForTemplates` | 1 | `InputPromptingService.promptForTemplates` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:171` |
| `ConfigurationService.requireConfigurationPath` | 1 | `ConfigurationPathRequiredError.constructor` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:182` |
| `ConfigurationService.resolveGeneratorInputs` | 1 | `InputService.resolveGeneratorInputs` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:205` |

</details>
<!-- callidescope:end -->
