<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/conformetry/conformetry-input`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 76 |
| Files | 23 |
| Calls traced | 67 |
| Call stacks | 3 |
| Deepest stack | 6 |
| Stacks through recursion | 0 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 14 |
| `maximumCallableBreadth` | 5 |

### Call stacks (depth)

**1. `InputPromptingService.validate`** — depth 6 · orphan-root

```text
🚀 InputPromptingService.validate(value: unknown): string | true [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:89]
  └─> InputSchemaService.validateValue(args: { input: SchemaInput; value: unknown; }): string | true [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:188]
     ↳ Validates a value, returning `true` or the reason it failed. An empty value fails only when the input is required.
    └─> InputSchemaService.validateEnum(args: { input: SchemaInput; value: string; }): string | true [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:44]
       ↳ Validates a value against a schema `enum`, when one is declared.
      └─> InputSchemaService.readEnumValues(propertySchema: unknown): string[] [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:154]
         ↳ Reads the string members of a schema `enum`.
        └─> InputSchemaService.readSchemaProperty(propertySchema: unknown, key: string): unknown [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:31]
           ↳ Reads one property off a schema fragment when it is an object.
          └─> InputSchemaService.find(…)([entryKey]: [string, any]): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:36]
```

**2. `assertNoCollisions`** — depth ≥ 3 · orphan-root

```text
🚀 assertNoCollisions(…): void [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:114]
   ↳ Fails when two generators would answer to the same thing.
  └─> findDuplicates(…): { message: string; path: (number | string)[]; }[] [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:33]
     ↳ Reports every key more than one generator claims.
    └─> map(…)(…): { message: string; path: number[]; } [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:55]
```

**3. `generatorHookSchema`** — depth 2 · orphan-root

```text
🚀 generatorHookSchema(hookName: string): z.ZodType<GeneratorHook> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:26]
   ↳ A function hook; Zod can only check it is callable.
  └─> custom(…)(value: unknown): value is Function [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:27]
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `InputService.resolveGeneratorInputs` | 5 | `InputOptionsService.collectGeneratorInputs`, `InputSchemaService.readPropertyNames`, `InputSchemaService.describeInput`, `InputService.acceptProvidedValue`, `InputService.resolveMissingValue` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:120` |
| `InputPromptingService.promptForInput` | 4 | `InputPromptingService.assertCanPrompt`, `InputSchemaService.readEnumValues`, `InputPromptingService.map(…)`, `InputSchemaService.readPromptMessage` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:74` |
| `findReservedNames` | 3 | `map(…)`, `filter(…)`, `map(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:66` |

<details>
<summary>37 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `findUnusableNames` | 3 | `map(…)`, `filter(…)`, `map(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:81` |
| `assertNoCollisions` | 3 | `findDuplicates`, `findUnusableNames`, `findReservedNames` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:114` |
| `InputSchemaService.validateValue` | 3 | `InputSchemaService.validateEnum`, `InputSchemaService.validateLength`, `InputSchemaService.validatePattern` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:188` |
| `InputOptionsService.collectOneInput` | 3 | `InputOptionsService.readOptionName`, `InputOptionsService.resolvePropertyName`, `InputOptionsService.readOptionValue` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/modules/input-options/input-options.service.ts:34` |
| `ConfigurationService.loadConformetryConfiguration` | 3 | `ConfigurationService.resolveConfigurationPath`, `UnknownConfigurationFileTypeError.constructor`, `ConfigurationService.loadConfigurationModule` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:104` |
| `findDuplicates` | 2 | `map(…)`, `filter(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:33` |
| `InputSchemaService.readEnumValues` | 2 | `InputSchemaService.readSchemaProperty`, `InputSchemaService.filter(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:154` |
| `InputPromptingService.assertCanPrompt` | 2 | `InputPromptingService.isAtTerminal`, `missingInputError` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:38` |
| `InputPromptingService.promptForTemplates` | 2 | `InputPromptingService.map(…)`, `InputPromptingService.filter(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:120` |
| `InputService.resolveMissingValue` | 2 | `InputPromptingService.promptForInput`, `InputSchemaService.validateValue` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:54` |
| `InputService.parseCommaDelimitedOption` | 2 | `InputService.filter(…)`, `InputService.map(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:74` |
| `generatorHookSchema` | 1 | `custom(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:26` |
| `missingInputError` | 1 | `InputError.constructor` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:191` |
| `missingDirectoryError` | 1 | `InputError.constructor` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.constants.ts:197` |
| `InputSchemaService.readSchemaProperty` | 1 | `InputSchemaService.find(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:31` |
| `InputSchemaService.validateEnum` | 1 | `InputSchemaService.readEnumValues` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:44` |
| `InputSchemaService.validateLength` | 1 | `InputSchemaService.readSchemaProperty` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:58` |
| `InputSchemaService.validatePattern` | 1 | `InputSchemaService.readSchemaProperty` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:90` |
| `InputSchemaService.readPromptMessage` | 1 | `InputSchemaService.readSchemaProperty` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:167` |
| `InputPromptingService.validate` | 1 | `InputSchemaService.validateValue` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:89` |
| `InputPromptingService.promptForTemplate` | 1 | `InputPromptingService.map(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:101` |
| `InputPromptingService.map(…)` | 1 | `InputPromptingService.describeChoice` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:105` |
| `InputPromptingService.map(…)` | 1 | `InputPromptingService.describeChoice` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-prompting/input-prompting.service.ts:130` |
| `InputOptionsService.resolvePropertyName` | 1 | `InputOptionsService.find(…)` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/modules/input-options/input-options.service.ts:99` |
| `InputOptionsService.collectGeneratorInputs` | 1 | `InputOptionsService.collectOneInput` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/modules/input-options/input-options.service.ts:118` |
| `InputService.acceptProvidedValue` | 1 | `InputSchemaService.validateValue` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:36` |
| `InputService.parseThresholdOption` | 1 | `InputService.parseOptionalOption` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:101` |
| `ConfigurationService.loadConfigurationModule` | 1 | `ConfigurationService.loadJsonConfiguration` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:49` |
| `ConfigurationService.describeInputs` | 1 | `InputSchemaService.describeInputs` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:88` |
| `ConfigurationService.isAtTerminal` | 1 | `InputPromptingService.isAtTerminal` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:95` |
| `ConfigurationService.parseCommaDelimitedOption` | 1 | `InputService.parseCommaDelimitedOption` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:122` |
| `ConfigurationService.parseOptionalOption` | 1 | `InputService.parseOptionalOption` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:129` |
| `ConfigurationService.parseThresholdOption` | 1 | `InputService.parseThresholdOption` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:134` |
| `ConfigurationService.promptForTemplate` | 1 | `InputPromptingService.promptForTemplate` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:139` |
| `ConfigurationService.promptForTemplates` | 1 | `InputPromptingService.promptForTemplates` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:146` |
| `ConfigurationService.requireConfigurationPath` | 1 | `ConfigurationPathRequiredError.constructor` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:157` |
| `ConfigurationService.resolveGeneratorInputs` | 1 | `InputService.resolveGeneratorInputs` | `projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:180` |

</details>
<!-- callidescope:end -->
