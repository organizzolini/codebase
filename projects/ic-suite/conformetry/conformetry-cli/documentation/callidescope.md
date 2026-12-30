<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/conformetry/conformetry-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 34 |
| Files | 24 |
| Calls traced | 26 |
| Call stacks | 18 |
| Deepest stack | 23 |
| Stacks through recursion | 1 |
| Unfollowable calls | 4 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 24 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `ValidateCommand.run`** — depth ≥ 23 · decorated-method

```text
🚀 ValidateCommand.run(_passedParameters: string[], options: ValidateCommandOptions): Promise<void> [projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:145]
   ↳ Runs validation and reports every difference found.
  └─> RunService.validate(args: ValidateRunArguments): Promise<ValidateOutcome> [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:396]
     ↳ Narrows the run to the selected templates and instances, then validates.
    └─> RunService.validateInstances(args: ValidateInstancesArguments): ValidatedRun [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:437]
       ↳ Measures instances against the configured templates and renders the report.
      └─> ValidationService.validate(args: RunValidationArguments): RunValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:217]
         ↳ Validates every instance and returns the differences found.
        └─> ValidationService.map(…)(instance: MatchedInstance): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:230]
          └─> ValidationService.compareInstance(…): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:92]
             ↳ Checks one instance's files exist, then compares the documents the validators claim.
            └─> ValidationService.map(…)(validator: ConformetryLanguageValidator): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:103]
              └─> RunnerService.runValidator(args: RunLanguageValidatorArguments): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:92]
                 ↳ Compares the documents a validator claims and returns its aggregated result.
                └─> RunnerService.map(…)(document: PreparedValidationDocument): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:99]
                  └─> RunnerService.validateDocument(…): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:44]
                     ↳ Compares one document and keeps its findings with its requirement size.
                    └─> JupyterService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:169]
                       ↳ Reports every notebook difference: envelope, missing cells, cell contents.
                      └─> JupyterService.map(…)(…): { error: { differenceType: "code"; expected: string; fix: string; language: "python"; message: string; weight: number; }; weight: number; } [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:189]
                        └─> JupyterService.weighMissingCell(args: { cell: PairedCells; document: PreparedValidationDocument; }): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:156]
                           ↳ Weighs a cell the notebook lacks, against an empty instance. A flat weight would price a large cell like an empty one.
                          └─> JupyterService.validateCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:110]
                             ↳ Validates one paired cell with the validator matching its kind.
                            └─> MarkdownService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/markdown.service.ts:48]
                               ↳ Reports every markdown structure the template requires and the file lacks.
                              └─> MarkdownTreeService.compareContainer(args: CompareNodeArguments): CompareNodeResult (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:71]
                                 ↳ Matches a container node, then descends into it.
                                └─> MarkdownTreeService.map(…)(…): { captures: { [x: string]: string; }; differences: MarkdownComparisonError[]; lastMatchedNode: MarkdownNode; totalWeight: number; } (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:98]
                                  └─> MarkdownTreeService.compareChildren(args: CompareChildrenArguments): CompareChildrenResult (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:161]
                                     ↳ Compares one level of two trees, descending into containers.
                                    └─> MarkdownTreeService.compareLeaf(args: CompareNodeArguments): CompareNodeResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:126]
                                       ↳ Matches a leaf node on its own identity, without descending.
                                      └─> MarkdownTreeService.findCandidates(args: CompareNodeArguments): MarkdownNode[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:147]
                                         ↳ Finds every instance sibling satisfying the template node.
                                        └─> MarkdownTreeService.filter(…)(instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:148]
                                          └─> MarkdownNodesService.capture(…): Record<string, string> | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:109]
                                             ↳ Matches an instance node against a template node, returning placeholder captures.
                                            └─> MarkdownNodesService.readText(node: MarkdownNode): string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:169]
                                               ↳ Reads a node's rendered plain text.
```

**2. `InstancesCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 InstancesCommand.run(_passedParameters: string[], options: InstancesCommandOptions): Promise<void> [projects/ic-suite/conformetry/conformetry-cli/src/modules/instances/instances.command.ts:80]
   ↳ Writes every instance found, filtered to the given templates.
  └─> RunService.listInstances(args: ListInstancesArguments): Promise<RejectedRun | string> [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:319]
     ↳ The listing of every instance found, the sentence saying there are none, or a refusal.
    └─> InstanceDiscoveryService.resolveInventoriedInstances(args: ResolveInventoryArguments): InventoriedInstance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:191]
       ↳ Lists every instance found, paired with the templates that explain it. `templateNames` narrows the pairing, dropping…
      └─> InstanceDiscoveryService.takeInventory(…): { templates: TemplateDefinition[]; weighed: { instance: Instance; pairings: InventoriedPairing[]; }[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:253]
         ↳ Weighs every instance the globs find against every declared template.
        └─> InstanceDiscoveryService.map(…)(instance: Instance): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:265]
          └─> InstanceDiscoveryService.weighInstance(…): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:81]
             ↳ Weighs one instance against every template, best fit first.
            └─> InstanceDiscoveryMatchingService.matchTemplates(…): TemplateMatch[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:158]
               ↳ Weighs every template sharing a file with the instance, best-first.
              └─> InstanceDiscoveryMatchingService.map(…)(…): { placeholderValues: Substitutions; substitutions: Substitutions; matchedFileCount: number; matchRatio: number; template: TemplateDefinition; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:164]
                └─> TemplateDiscoveryService.countMatchingFiles(…): number [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:159]
                   ↳ Counts how many of a template's files the instance path already has.
                  └─> TemplateDiscoveryService.filter(…)(templateFilePath: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:168]
                    └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:215]
                       ↳ Maps a template file path to the instance file path it governs.
                      └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
                         ↳ Renders a template path with mustache.
                        └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
                           ↳ Refuses to render a template asking for a value nobody supplied.
                          └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
                             ↳ Every placeholder a template interpolates, deduplicated.
                            └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**3. `TemplatesCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 TemplatesCommand.run(_passedParameters: string[], options: TemplatesCommandOptions): Promise<void> [projects/ic-suite/conformetry/conformetry-cli/src/modules/templates/templates.command.ts:87]
   ↳ Writes every declared template, filtered to the given instances.
  └─> RunService.listTemplates(args: ListTemplatesArguments): Promise<RejectedRun | string> [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:353]
     ↳ The listing of every template declared, the sentence saying there are none, or a refusal.
    └─> InstanceDiscoveryService.resolveInventoriedTemplates(args: ResolveInventoryArguments): InventoriedTemplate[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:214]
       ↳ Lists every template declared, paired with the instances it explains. `instancePatterns` narrows which instances count.
      └─> InstanceDiscoveryService.takeInventory(…): { templates: TemplateDefinition[]; weighed: { instance: Instance; pairings: InventoriedPairing[]; }[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:253]
         ↳ Weighs every instance the globs find against every declared template.
        └─> InstanceDiscoveryService.map(…)(instance: Instance): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:265]
          └─> InstanceDiscoveryService.weighInstance(…): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:81]
             ↳ Weighs one instance against every template, best fit first.
            └─> InstanceDiscoveryMatchingService.matchTemplates(…): TemplateMatch[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:158]
               ↳ Weighs every template sharing a file with the instance, best-first.
              └─> InstanceDiscoveryMatchingService.map(…)(…): { placeholderValues: Substitutions; substitutions: Substitutions; matchedFileCount: number; matchRatio: number; template: TemplateDefinition; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:164]
                └─> TemplateDiscoveryService.countMatchingFiles(…): number [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:159]
                   ↳ Counts how many of a template's files the instance path already has.
                  └─> TemplateDiscoveryService.filter(…)(templateFilePath: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:168]
                    └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:215]
                       ↳ Maps a template file path to the instance file path it governs.
                      └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
                         ↳ Renders a template path with mustache.
                        └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
                           ↳ Refuses to render a template asking for a value nobody supplied.
                          └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
                             ↳ Every placeholder a template interpolates, deduplicated.
                            └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

<details>
<summary>15 more call stacks</summary>

**4. `GenerateCommand.run`** — depth ≥ 11 · decorated-method

```text
🚀 GenerateCommand.run(passedParameters: string[], options: GenerateCommandOptions): Promise<void> [projects/ic-suite/conformetry/conformetry-cli/src/modules/generate/generate.command.ts:93]
   ↳ Resolves the template's inputs and writes its files, or reports why it was refused.
  └─> RunService.generate(args: GenerateRunArguments): Promise<GenerateOutcome> [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:242]
     ↳ Resolves the template's inputs and writes its files.
    └─> RunService.resolveInputs(…): Promise<RejectedRun | { inputs: Record<string, string>; optionalInputNames: string[]; }> [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:210]
       ↳ The template's inputs from the command line or a prompt, or a refusal naming the bad one.
      └─> ConfigurationService.resolveGeneratorInputs(args: ResolveGeneratorInputsArguments): Promise<Record<string, string>> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:180]
         ↳ Resolves generator inputs from raw command-line arguments.
        └─> InputService.resolveGeneratorInputs(args: ResolveGeneratorInputsArguments): Promise<Record<string, string>> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:120]
           ↳ Resolves a generator's inputs from raw command-line arguments, prompting for a missing one.
          └─> InputService.acceptProvidedValue(args: { input: SchemaInput; value: string; }): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:36]
             ↳ Validates a value the caller already had, throwing if it is invalid.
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

**5. `InstancesCommand.parseTemplates`** — depth 4 · decorated-method

```text
🚀 InstancesCommand.parseTemplates(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-cli/src/modules/instances/instances.command.ts:70]
   ↳ Parses the optional template filter.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:122]
     ↳ Splits a comma-delimited filter option into its values.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:74]
       ↳ Splits a comma-delimited filter option into its values.
      └─> InputService.filter(…)(item: string): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:84]
```

**6. `TemplatesCommand.parseInstances`** — depth 4 · decorated-method

```text
🚀 TemplatesCommand.parseInstances(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-cli/src/modules/templates/templates.command.ts:68]
   ↳ Parses the optional instance filter.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:122]
     ↳ Splits a comma-delimited filter option into its values.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:74]
       ↳ Splits a comma-delimited filter option into its values.
      └─> InputService.filter(…)(item: string): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:84]
```

**7. `ValidateCommand.parseInstances`** — depth 4 · decorated-method

```text
🚀 ValidateCommand.parseInstances(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:102]
   ↳ Parses the optional instance glob override.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:122]
     ↳ Splits a comma-delimited filter option into its values.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:74]
       ↳ Splits a comma-delimited filter option into its values.
      └─> InputService.filter(…)(item: string): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:84]
```

**8. `ValidateCommand.parseLanguages`** — depth 4 · decorated-method

```text
🚀 ValidateCommand.parseLanguages(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:112]
   ↳ Parses the optional language filter.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:122]
     ↳ Splits a comma-delimited filter option into its values.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:74]
       ↳ Splits a comma-delimited filter option into its values.
      └─> InputService.filter(…)(item: string): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:84]
```

**9. `ValidateCommand.parseTemplates`** — depth 4 · decorated-method

```text
🚀 ValidateCommand.parseTemplates(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:126]
   ↳ Parses the optional template filter.
  └─> ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:122]
     ↳ Splits a comma-delimited filter option into its values.
    └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:74]
       ↳ Splits a comma-delimited filter option into its values.
      └─> InputService.filter(…)(item: string): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:84]
```

**10. `ValidateCommand.parseThreshold`** — depth 4 · decorated-method

```text
🚀 ValidateCommand.parseThreshold(value: string | undefined): number | undefined [projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:135]
   ↳ Parses the optional run-level conformance threshold.
  └─> ConfigurationService.parseThresholdOption(value: string | undefined): number | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:134]
     ↳ Parses a threshold option as a ratio from 0 to 1.
    └─> InputService.parseThresholdOption(value: string | undefined): number | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:101]
       ↳ Parses a threshold option as a ratio from 0 to 1.
      └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:90]
         ↳ Trims an optional string option, treating blank as absent.
```

**11. `GenerateCommand.parseConfig`** — depth ≥ 3 · decorated-method

```text
🚀 GenerateCommand.parseConfig(value: string | undefined): string [projects/ic-suite/conformetry/conformetry-cli/src/modules/generate/generate.command.ts:48]
   ↳ Parses the required configuration path.
  └─> ConfigurationService.requireConfigurationPath(value: string | undefined, surface: string): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:157]
     ↳ Returns the configuration path, or throws when it is absent or blank. `surface` names where the path was expected.
    └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:19]
```

**12. `GenerateCommand.parseDirectory`** — depth 3 · decorated-method

```text
🚀 GenerateCommand.parseDirectory(value: string | undefined): string | undefined [projects/ic-suite/conformetry/conformetry-cli/src/modules/generate/generate.command.ts:61]
   ↳ Parses the output directory override.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:129]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:90]
       ↳ Trims an optional string option, treating blank as absent.
```

**13. `GenerateCommand.parseParent`** — depth 3 · decorated-method

```text
🚀 GenerateCommand.parseParent(value: string | undefined): string | undefined [projects/ic-suite/conformetry/conformetry-cli/src/modules/generate/generate.command.ts:70]
   ↳ Parses the unit a new one is nested under, found beneath `--directory`.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:129]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:90]
       ↳ Trims an optional string option, treating blank as absent.
```

**14. `GenerateCommand.parseTemplate`** — depth 3 · decorated-method

```text
🚀 GenerateCommand.parseTemplate(value: string | undefined): string | undefined [projects/ic-suite/conformetry/conformetry-cli/src/modules/generate/generate.command.ts:84]
   ↳ Parses the name of the template to render. Optional, so a bare `generate` reaches the picker.
  └─> ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:129]
     ↳ Trims an optional string option, treating blank as absent.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:90]
       ↳ Trims an optional string option, treating blank as absent.
```

**15. `InstancesCommand.parseConfig`** — depth ≥ 3 · decorated-method

```text
🚀 InstancesCommand.parseConfig(value: string | undefined): string [projects/ic-suite/conformetry/conformetry-cli/src/modules/instances/instances.command.ts:48]
   ↳ Parses the required configuration path.
  └─> ConfigurationService.requireConfigurationPath(value: string | undefined, surface: string): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:157]
     ↳ Returns the configuration path, or throws when it is absent or blank. `surface` names where the path was expected.
    └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:19]
```

**16. `TemplatesCommand.parseConfig`** — depth ≥ 3 · decorated-method

```text
🚀 TemplatesCommand.parseConfig(value: string | undefined): string [projects/ic-suite/conformetry/conformetry-cli/src/modules/templates/templates.command.ts:55]
   ↳ Parses the required configuration path.
  └─> ConfigurationService.requireConfigurationPath(value: string | undefined, surface: string): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:157]
     ↳ Returns the configuration path, or throws when it is absent or blank. `surface` names where the path was expected.
    └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:19]
```

**17. `ValidateCommand.parseConfig`** — depth ≥ 3 · decorated-method

```text
🚀 ValidateCommand.parseConfig(value: string | undefined): string [projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:89]
   ↳ Parses the required configuration path.
  └─> ConfigurationService.requireConfigurationPath(value: string | undefined, surface: string): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:157]
     ↳ Returns the configuration path, or throws when it is absent or blank. `surface` names where the path was expected.
    └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:19]
```

**18. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/ic-suite/conformetry/conformetry-cli/src/conformetry-cli.main.ts:15]
   ↳ Bootstraps the NestJS command application.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/ic-suite/conformetry/conformetry-cli/src/conformetry-cli.constants.ts:13]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ValidateCommand.run` | 4 | `RunService.validate`, `reportRejection`, `ValidateCommand.reportEmptySelection`, `ValidateCommand.reportResult` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:145` |
| `GenerateCommand.run` | 3 | `RunService.generate`, `reportRejection`, `GenerateCommand.map(…)` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/generate/generate.command.ts:93` |
| `InstancesCommand.run` | 2 | `RunService.listInstances`, `reportListing` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/instances/instances.command.ts:80` |

<details>
<summary>16 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `TemplatesCommand.run` | 2 | `RunService.listTemplates`, `reportListing` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/templates/templates.command.ts:87` |
| `reportListing` | 1 | `reportRejection` | `projects/ic-suite/conformetry/conformetry-cli/src/conformetry-cli.constants.ts:34` |
| `GenerateCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/generate/generate.command.ts:48` |
| `GenerateCommand.parseDirectory` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/generate/generate.command.ts:61` |
| `GenerateCommand.parseParent` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/generate/generate.command.ts:70` |
| `GenerateCommand.parseTemplate` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/generate/generate.command.ts:84` |
| `InstancesCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/instances/instances.command.ts:48` |
| `InstancesCommand.parseTemplates` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/instances/instances.command.ts:70` |
| `TemplatesCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/templates/templates.command.ts:55` |
| `TemplatesCommand.parseInstances` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/templates/templates.command.ts:68` |
| `ValidateCommand.parseConfig` | 1 | `ConfigurationService.requireConfigurationPath` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:89` |
| `ValidateCommand.parseInstances` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:102` |
| `ValidateCommand.parseLanguages` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:112` |
| `ValidateCommand.parseTemplates` | 1 | `ConfigurationService.parseCommaDelimitedOption` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:126` |
| `ValidateCommand.parseThreshold` | 1 | `ConfigurationService.parseThresholdOption` | `projects/ic-suite/conformetry/conformetry-cli/src/modules/validate/validate.command.ts:135` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/ic-suite/conformetry/conformetry-cli/src/conformetry-cli.main.ts:15` |

</details>
<!-- callidescope:end -->
