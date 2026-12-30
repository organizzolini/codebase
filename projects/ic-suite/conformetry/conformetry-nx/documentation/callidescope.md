<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/conformetry/conformetry-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 128 |
| Files | 50 |
| Calls traced | 166 |
| Call stacks | 22 |
| Deepest stack | 23 |
| Stacks through recursion | 2 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 24 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `validateExecutor`** — depth ≥ 23 · exported

```text
🚀 validateExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/conformetry/conformetry-nx/src/executors/validate/executor.ts:13]
   ↳ Validates one project's instances against their conformetry templates.
  └─> PluginService.runValidation(args: RunValidationArguments): Promise<RunValidationResult> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:385]
     ↳ Validates one project's instances and renders the report.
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

**2. `PluginService.runValidation`** — depth ≥ 22 · exported

```text
🚀 PluginService.runValidation(args: RunValidationArguments): Promise<RunValidationResult> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:385]
   ↳ Validates one project's instances and renders the report.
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

**3. `runBootstrapCli`** — depth ≥ 13 · exported

```text
🚀 runBootstrapCli(workspaceRoot: string): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:64]
   ↳ Bootstraps the plugin, warning rather than failing the install.
  └─> bootstrapPlugin(workspaceRoot: string): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:23]
     ↳ Emits the generator plugin and links it for Nx.
    └─> BootstrapService.bootstrap(workspaceRoot: string): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:143]
       ↳ Emits the generator plugin and links it for Nx.
      └─> BootstrapService.emitPluginFiles(workspaceRoot: string): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:47]
         ↳ Asks the generator service for every file the plugin consists of.
        └─> GeneratorService.emitPlugin(args: EmitPluginArguments): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:198]
           ↳ Returns every file the consumer's generator plugin consists of.
          └─> GeneratorService.map(…)(…): { content: string; filePath: string; } [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:224]
            └─> GeneratorService.resolveScopedProjectNames(…): string[] | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:168]
               ↳ The projects a generator's tagged groups admit, or nothing when it has none.
              └─> ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:116]
                 ↳ The projects a generator's tagged groups admit, by name and sorted.
                └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:129]
                  └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:130]
                    └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
                       ↳ Returns whether a group applies to a project.
                      └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
                         ↳ Whether a group locates its instances by project tag.
                        └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
                           ↳ Whether a group locates its instances inside the hosts its tags select.
```

<details>
<summary>19 more call stacks</summary>

**4. `runConformetryGenerator`** — depth ≥ 13 · exported

```text
🚀 runConformetryGenerator(…): Promise<string[]> [projects/ic-suite/conformetry/conformetry-nx/src/index.ts:83]
   ↳ Runs one configured generator against an Nx tree.
  └─> PluginService.runGenerator(args: RunGeneratorArguments): Promise<string[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:334]
     ↳ Runs one configured generator against an Nx tree. Writes go to the tree, not disk, so `--dry-run` is honest.
    └─> PluginService.assertPluginInSync(args: { configurationPath: string; workspaceRoot: string; }): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:115]
       ↳ Fails fast when the plugin would run against a stale or broken setup.
      └─> PluginService.assertEmittedPluginCurrent(args: { configurationPath: string; workspaceRoot: string; }): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:81]
         ↳ Fails when the emitted Nx plugin no longer matches the configuration.
        └─> GeneratorService.emitPlugin(args: EmitPluginArguments): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:198]
           ↳ Returns every file the consumer's generator plugin consists of.
          └─> GeneratorService.map(…)(…): { content: string; filePath: string; } [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:224]
            └─> GeneratorService.resolveScopedProjectNames(…): string[] | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:168]
               ↳ The projects a generator's tagged groups admit, or nothing when it has none.
              └─> ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:116]
                 ↳ The projects a generator's tagged groups admit, by name and sorted.
                └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:129]
                  └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:130]
                    └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
                       ↳ Returns whether a group applies to a project.
                      └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
                         ↳ Whether a group locates its instances by project tag.
                        └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
                           ↳ Whether a group locates its instances inside the hosts its tags select.
```

**5. `PluginService.runGenerator`** — depth ≥ 12 · exported

```text
🚀 PluginService.runGenerator(args: RunGeneratorArguments): Promise<string[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:334]
   ↳ Runs one configured generator against an Nx tree. Writes go to the tree, not disk, so `--dry-run` is honest.
  └─> PluginService.assertPluginInSync(args: { configurationPath: string; workspaceRoot: string; }): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:115]
     ↳ Fails fast when the plugin would run against a stale or broken setup.
    └─> PluginService.assertEmittedPluginCurrent(args: { configurationPath: string; workspaceRoot: string; }): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:81]
       ↳ Fails when the emitted Nx plugin no longer matches the configuration.
      └─> GeneratorService.emitPlugin(args: EmitPluginArguments): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:198]
         ↳ Returns every file the consumer's generator plugin consists of.
        └─> GeneratorService.map(…)(…): { content: string; filePath: string; } [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:224]
          └─> GeneratorService.resolveScopedProjectNames(…): string[] | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:168]
             ↳ The projects a generator's tagged groups admit, or nothing when it has none.
            └─> ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:116]
               ↳ The projects a generator's tagged groups admit, by name and sorted.
              └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:129]
                └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:130]
                  └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
                     ↳ Returns whether a group applies to a project.
                    └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
                       ↳ Whether a group locates its instances by project tag.
                      └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
                         ↳ Whether a group locates its instances inside the hosts its tags select.
```

**6. `bootstrapPlugin`** — depth ≥ 12 · exported

```text
🚀 bootstrapPlugin(workspaceRoot: string): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:23]
   ↳ Emits the generator plugin and links it for Nx.
  └─> BootstrapService.bootstrap(workspaceRoot: string): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:143]
     ↳ Emits the generator plugin and links it for Nx.
    └─> BootstrapService.emitPluginFiles(workspaceRoot: string): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:47]
       ↳ Asks the generator service for every file the plugin consists of.
      └─> GeneratorService.emitPlugin(args: EmitPluginArguments): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:198]
         ↳ Returns every file the consumer's generator plugin consists of.
        └─> GeneratorService.map(…)(…): { content: string; filePath: string; } [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:224]
          └─> GeneratorService.resolveScopedProjectNames(…): string[] | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:168]
             ↳ The projects a generator's tagged groups admit, or nothing when it has none.
            └─> ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:116]
               ↳ The projects a generator's tagged groups admit, by name and sorted.
              └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:129]
                └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:130]
                  └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
                     ↳ Returns whether a group applies to a project.
                    └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
                       ↳ Whether a group locates its instances by project tag.
                      └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
                         ↳ Whether a group locates its instances inside the hosts its tags select.
```

**7. `anonymous`** — depth ≥ 12 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/conformetry/conformetry-nx/src/index.ts:43]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:264]
     ↳ Infers a validation target onto each project with instances. Empty targets still cost a task in every `run-many`.
    └─> InstancesService.findProjectInstances(args: FindProjectInstancesArguments): Promise<Instance[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:40]
       ↳ Expands the instance groups that apply to a project.
      └─> InstanceDiscoveryService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:108]
         ↳ Expands instance groups into the instances inside one folder.
        └─> InstanceDiscoveryLocatingService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:189]
           ↳ Expands groups into the instances inside one folder.
          └─> InstanceDiscoveryLocatingService.flatMap(…)(this: undefined, group: ConformetryInstanceGroup): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:193]
            └─> InstanceDiscoveryLocatingService.expandGroup(…): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:63]
               ↳ Expands one group's globs, reusing an earlier expansion of the same request.
              └─> InstanceDiscoveryLocatingService.findInstances(args: FindInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:225]
                 ↳ Expands every pattern into one instance per distinct path, name, and scope kind.
                └─> InstanceDiscoveryLocatingService.globEntries(…): fs.Dirent<string>[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93]
                   ↳ Expands one pattern, leaving out every path an exclude glob matches.
                  └─> InstanceDiscoveryLocatingService.filter(…)(entry: fs.Dirent<string>): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:103]
                    └─> InstanceDiscoveryLocatingService.isExcluded(…): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:112]
                       ↳ Whether an exclude glob matches a found path, workspace-relative.
                      └─> InstanceDiscoveryLocatingService.some(…)(pattern: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:122]
```

**8. `PluginService.inferTargets`** — depth ≥ 11 · exported

```text
🚀 PluginService.inferTargets(args: InferTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:264]
   ↳ Infers a validation target onto each project with instances. Empty targets still cost a task in every `run-many`.
  └─> InstancesService.findProjectInstances(args: FindProjectInstancesArguments): Promise<Instance[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:40]
     ↳ Expands the instance groups that apply to a project.
    └─> InstanceDiscoveryService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:108]
       ↳ Expands instance groups into the instances inside one folder.
      └─> InstanceDiscoveryLocatingService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:189]
         ↳ Expands groups into the instances inside one folder.
        └─> InstanceDiscoveryLocatingService.flatMap(…)(this: undefined, group: ConformetryInstanceGroup): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:193]
          └─> InstanceDiscoveryLocatingService.expandGroup(…): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:63]
             ↳ Expands one group's globs, reusing an earlier expansion of the same request.
            └─> InstanceDiscoveryLocatingService.findInstances(args: FindInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:225]
               ↳ Expands every pattern into one instance per distinct path, name, and scope kind.
              └─> InstanceDiscoveryLocatingService.globEntries(…): fs.Dirent<string>[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93]
                 ↳ Expands one pattern, leaving out every path an exclude glob matches.
                └─> InstanceDiscoveryLocatingService.filter(…)(entry: fs.Dirent<string>): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:103]
                  └─> InstanceDiscoveryLocatingService.isExcluded(…): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:112]
                     ↳ Whether an exclude glob matches a found path, workspace-relative.
                    └─> InstanceDiscoveryLocatingService.some(…)(pattern: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:122]
```

**9. `InstancesService.findProjectInstances`** — depth ≥ 10 · exported

```text
🚀 InstancesService.findProjectInstances(args: FindProjectInstancesArguments): Promise<Instance[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:40]
   ↳ Expands the instance groups that apply to a project.
  └─> InstanceDiscoveryService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:108]
     ↳ Expands instance groups into the instances inside one folder.
    └─> InstanceDiscoveryLocatingService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:189]
       ↳ Expands groups into the instances inside one folder.
      └─> InstanceDiscoveryLocatingService.flatMap(…)(this: undefined, group: ConformetryInstanceGroup): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:193]
        └─> InstanceDiscoveryLocatingService.expandGroup(…): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:63]
           ↳ Expands one group's globs, reusing an earlier expansion of the same request.
          └─> InstanceDiscoveryLocatingService.findInstances(args: FindInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:225]
             ↳ Expands every pattern into one instance per distinct path, name, and scope kind.
            └─> InstanceDiscoveryLocatingService.globEntries(…): fs.Dirent<string>[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93]
               ↳ Expands one pattern, leaving out every path an exclude glob matches.
              └─> InstanceDiscoveryLocatingService.filter(…)(entry: fs.Dirent<string>): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:103]
                └─> InstanceDiscoveryLocatingService.isExcluded(…): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:112]
                   ↳ Whether an exclude glob matches a found path, workspace-relative.
                  └─> InstanceDiscoveryLocatingService.some(…)(pattern: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:122]
```

**10. `syncGenerator`** — depth ≥ 10 · exported

```text
🚀 syncGenerator(tree: Tree, options?: SyncGeneratorOptions): Promise<SyncGeneratorResult> [projects/ic-suite/conformetry/conformetry-nx/src/generators/sync/generator.ts:31]
   ↳ Regenerates the workspace's conformetry generator plugin.
  └─> GeneratorService.emitPlugin(args: EmitPluginArguments): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:198]
     ↳ Returns every file the consumer's generator plugin consists of.
    └─> GeneratorService.map(…)(…): { content: string; filePath: string; } [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:224]
      └─> GeneratorService.resolveScopedProjectNames(…): string[] | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:168]
         ↳ The projects a generator's tagged groups admit, or nothing when it has none.
        └─> ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:116]
           ↳ The projects a generator's tagged groups admit, by name and sorted.
          └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:129]
            └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:130]
              └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
                 ↳ Returns whether a group applies to a project.
                └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
                   ↳ Whether a group locates its instances by project tag.
                  └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
                     ↳ Whether a group locates its instances inside the hosts its tags select.
```

**11. `ScopeService.resolveScopedProjectNames`** — depth 6 · exported

```text
🚀 ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:116]
   ↳ The projects a generator's tagged groups admit, by name and sorted.
  └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:129]
    └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:130]
      └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
         ↳ Returns whether a group applies to a project.
        └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
           ↳ Whether a group locates its instances by project tag.
          └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
             ↳ Whether a group locates its instances inside the hosts its tags select.
```

**12. `ScopeService.resolveGroup`** — depth 4 · exported

```text
🚀 ScopeService.resolveGroup(…): ConformetryInstanceGroup[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:58]
   ↳ Resolves one group against a project, into workspace-relative globs.
  └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
     ↳ Returns whether a group applies to a project.
    └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
       ↳ Whether a group locates its instances by project tag.
      └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
         ↳ Whether a group locates its instances inside the hosts its tags select.
```

**13. `ScopeService.resolveScopedDirectory`** — depth 4 · exported

```text
🚀 ScopeService.resolveScopedDirectory(groups: ConformetryInstanceGroup[]): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:91]
   ↳ The folder a group's first glob points at.
  └─> ScopeService.find(…)(entry: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:94]
    └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
       ↳ Whether a group locates its instances by project tag.
      └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
         ↳ Whether a group locates its instances inside the hosts its tags select.
```

**14. `ScopeService.matchesProject`** — depth 3 · exported

```text
🚀 ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
   ↳ Returns whether a group applies to a project.
  └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
     ↳ Whether a group locates its instances by project tag.
    └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
       ↳ Whether a group locates its instances inside the hosts its tags select.
```

**15. `OptionsService.resolveConfigurationPath`** — depth ≥ 3 · exported

```text
🚀 OptionsService.resolveConfigurationPath(…): string [projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:87]
   ↳ Reads the configuration path the run was given, or refuses.
  └─> ConfigurationService.requireConfigurationPath(value: string | undefined, surface: string): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:157]
     ↳ Returns the configuration path, or throws when it is absent or blank. `surface` names where the path was expected.
    └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:19]
```

**16. `OptionsService.resolvePluginOptions`** — depth ≥ 3 · exported

```text
🚀 OptionsService.resolvePluginOptions(options: unknown, surface?: string): ConformetryPluginOptions [projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:129]
   ↳ Resolves the effective plugin options from an untrusted value.
  └─> ConfigurationService.requireConfigurationPath(value: string | undefined, surface: string): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:157]
     ↳ Returns the configuration path, or throws when it is absent or blank. `surface` names where the path was expected.
    └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:19]
```

**17. `AdapterService.listDirectory`** — depth 3 · orphan-root

```text
🚀 AdapterService.listDirectory(directoryPath: string): Promise<DirectoryEntry[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:105]
  └─> AdapterService.listDirectory(…): Promise<DirectoryEntry[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:35]
     ↳ Lists a directory through the tree inside the workspace. Lets a generator see edits made earlier in the same run.
    └─> AdapterService.resolveTreePath(args: { directoryPath: string; workspaceRoot: string; }): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:82]
       ↳ Converts an absolute path to the workspace-relative form a `Tree` uses, or returns `undefined` when the path lies…
```

**18. `AdapterService.readFile`** — depth 3 · orphan-root

```text
🚀 AdapterService.readFile(filePath: string): Promise<string> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:115]
  └─> AdapterService.readFile(…): Promise<string> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:61]
     ↳ Reads a file through the tree when possible, the filesystem otherwise.
    └─> AdapterService.resolveTreePath(args: { directoryPath: string; workspaceRoot: string; }): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:82]
       ↳ Converts an absolute path to the workspace-relative form a `Tree` uses, or returns `undefined` when the path lies…
```

**19. `OptionsService.readRegisteredConfigurationPath`** — depth 2 · exported

```text
🚀 OptionsService.readRegisteredConfigurationPath(nxConfiguration: unknown): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:48]
   ↳ Reads this plugin's `configurationPath` out of an `nx.json`, if it names one.
  └─> OptionsService.isUnknownArray(value: unknown): value is unknown[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:31]
     ↳ Narrows an untrusted value to an array without widening it to `any`.
```

**20. `PluginService.buildTemplateHashCommand`** — depth 2 · exported

```text
🚀 PluginService.buildTemplateHashCommand(templatePaths: string[]): string [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:243]
   ↳ Builds the command that digests the template folders.
  └─> PluginService.buildTemplateHashProgram(templatePaths: string[]): string [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:252]
     ↳ Builds the Node program that prints one digest of the template folders.
```

**21. `resolvePluginService`** — depth 2 · exported

```text
🚀 resolvePluginService(): Promise<PluginService> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:46]
   ↳ Resolves the service backing target inference, generation, and validation.
  └─> resolvePluginContext(): Promise<INestApplicationContext> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:88]
     ↳ Builds, or returns, this process's application context.
```

**22. `AdapterService.writeFile`** — depth 2 · orphan-root

```text
🚀 AdapterService.writeFile(filePath: string, content: string): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:122]
  └─> AdapterService.resolveTreePath(args: { directoryPath: string; workspaceRoot: string; }): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:82]
     ↳ Converts an absolute path to the workspace-relative form a `Tree` uses, or returns `undefined` when the path lies…
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PluginService.runGenerator` | 8 | `PluginService.resolveOptions`, `PluginService.assertPluginInSync`, `PluginService.resolveGeneratorDefinition`, `AdapterService.createAdapters`, `OptionsService.resolveGeneratorInputs`, `RunService.generateInstance`, `PathsService.resolveGenerationPath`, `ConfigurationService.describeInputs` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:334` |
| `syncGenerator` | 8 | `resolveGeneratorService`, `resolveOptionsService`, `resolveProjectsService`, `GeneratorService.emitPlugin`, `OptionsService.resolveConfigurationPath`, `readNxConfiguration`, `ProjectsService.listWorkspaceProjects`, `assign(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/generators/sync/generator.ts:31` |
| `GeneratorService.emitPlugin` | 6 | `ConfigurationService.loadConformetryConfiguration`, `GeneratorService.toSorted(…)`, `GeneratorService.buildGeneratorsManifest`, `GeneratorService.map(…)`, `GeneratorService.map(…)`, `GeneratorService.stringify` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:198` |

<details>
<summary>67 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PathsService.resolveAllowedDirectories` | 6 | `ConfigurationService.loadConformetryConfiguration`, `PathsService.flatMap(…)`, `PathsService.filter(…)`, `PathsService.find(…)`, `PathsService.some(…)`, `PathsService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:125` |
| `PathsService.resolveGenerationPath` | 6 | `PathsService.resolveAllowedDirectories`, `PathsService.resolveExplicitDirectory`, `PathsService.resolveNewProjectPath`, `InstancesService.findProjectInstances`, `PathsService.resolveNamedUnitPath`, `PathsService.resolveProjectParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:446` |
| `PathsService.resolveScope` | 5 | `ConfigurationService.loadConformetryConfiguration`, `PathsService.find(…)`, `ScopeService.resolveScopedDirectory`, `PathsService.find(…)`, `ParentService.resolveChildFolder` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:389` |
| `PluginService.inferTargets` | 5 | `PluginService.resolveOptions`, `PluginService.resolveTemplateInputs`, `PluginService.filter(…)`, `ProjectsService.readProjectScope`, `InstancesService.findProjectInstances` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:264` |
| `PluginService.runValidation` | 5 | `PluginService.resolveOptions`, `PluginService.assertPluginInSync`, `RunService.validateInstances`, `ConfigurationService.loadConformetryConfiguration`, `InstancesService.findProjectInstances` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:385` |
| `ScopeService.resolveScopedProjectNames` | 4 | `ScopeService.filter(…)`, `ScopeService.toSorted(…)`, `ScopeService.map(…)`, `ScopeService.filter(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:116` |
| `ProjectsService.listWorkspaceProjects` | 4 | `ProjectsService.toSorted(…)`, `ProjectsService.map(…)`, `ProjectsService.listProjectConfigurationFiles`, `ProjectsService.readIgnoredPaths` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:110` |
| `BootstrapService.emitPluginFiles` | 4 | `GeneratorService.emitPlugin`, `OptionsService.resolveConfigurationPath`, `ProjectsService.readNxConfiguration`, `ProjectsService.listWorkspaceProjects` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:47` |
| `InstancesService.findProjectInstances` | 4 | `ConfigurationService.loadConformetryConfiguration`, `InstanceDiscoveryService.findGroupInstances`, `InstancesService.flatMap(…)`, `InstancesService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:40` |
| `PathsService.resolveNewProjectPath` | 4 | `InstanceDiscoveryDirectoriesService.staticDirectoryPrefix`, `missingDirectoryError`, `PathsService.resolveTypeDirectoryPath`, `PatternsService.assertDirectoryAllowed` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:294` |
| `PluginService.resolveTemplateInputs` | 4 | `ConfigurationService.loadConformetryConfiguration`, `PluginService.map(…)`, `PluginService.map(…)`, `PluginService.buildTemplateHashCommand` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:216` |
| `anonymous` | 4 | `resolvePluginService`, `PluginService.inferTargets`, `filter(…)`, `map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/index.ts:43` |
| `ScopeService.resolveGroup` | 3 | `ScopeService.matchesProject`, `ScopeService.isProjectGroup`, `ScopeService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:58` |
| `GeneratorService.buildSchema` | 3 | `GeneratorService.stringify`, `GeneratorService.buildSchemaProperties`, `ConfigurationService.describeInputs` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:111` |
| `BootstrapService.bootstrap` | 3 | `BootstrapService.emitPluginFiles`, `BootstrapService.writePlugin`, `BootstrapService.linkPlugin` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:143` |
| `AdapterService.listDirectory` | 3 | `AdapterService.resolveTreePath`, `AdapterService.map(…)`, `AdapterService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:35` |
| `PluginService.resolveGeneratorDefinition` | 3 | `ConfigurationService.loadConformetryConfiguration`, `PluginService.find(…)`, `PluginService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:156` |
| `PluginService.resolveOptions` | 3 | `OptionsService.readRegisteredConfigurationPath`, `ProjectsService.readNxConfiguration`, `OptionsService.resolvePluginOptions` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:185` |
| `ScopeService.matchesProject` | 2 | `ScopeService.isProjectGroup`, `ScopeService.every(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40` |
| `ScopeService.resolveScopedDirectory` | 2 | `ScopeService.find(…)`, `ScopeService.findIndex(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:91` |
| `GeneratorService.map(…)` | 2 | `GeneratorService.buildSchema`, `GeneratorService.resolveScopedProjectNames` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:224` |
| `OptionsService.readRegisteredConfigurationPath` | 2 | `OptionsService.isUnknownArray`, `OptionsService.readString` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:48` |
| `OptionsService.resolveConfigurationPath` | 2 | `ConfigurationService.requireConfigurationPath`, `OptionsService.readRegisteredConfigurationPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:87` |
| `OptionsService.resolvePluginOptions` | 2 | `ConfigurationService.requireConfigurationPath`, `OptionsService.readString` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:129` |
| `ProjectsService.readIgnoredPaths` | 2 | `ProjectsService.filter(…)`, `ProjectsService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:90` |
| `ProjectsService.readProjectScope` | 2 | `ProjectsService.isUnknownArray`, `ProjectsService.filter(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:144` |
| `PatternsService.assertDirectoryAllowed` | 2 | `PatternsService.some(…)`, `InputError.constructor` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/modules/patterns/patterns.service.ts:31` |
| `PathsService.requireModulePath` | 2 | `PathsService.resolveModulePath`, `PathsService.resolveNestedModulePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:65` |
| `PathsService.requireParentPath` | 2 | `PathsService.resolveScope`, `PathsService.resolveParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:95` |
| `PathsService.resolveNamedUnitPath` | 2 | `PathsService.requireParentPath`, `PathsService.requireModulePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:229` |
| `PathsService.resolveNestedModulePath` | 2 | `PathsService.resolveScope`, `PathsService.resolveParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:266` |
| `PathsService.resolveProjectParentPath` | 2 | `PathsService.resolveScope`, `PathsService.resolveModuleParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:364` |
| `PluginService.assertEmittedPluginCurrent` | 2 | `GeneratorService.emitPlugin`, `ProjectsService.listWorkspaceProjects` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:81` |
| `PluginService.assertPluginInSync` | 2 | `PluginService.assertTemplatesExist`, `PluginService.assertEmittedPluginCurrent` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:115` |
| `PluginService.assertTemplatesExist` | 2 | `ConfigurationService.loadConformetryConfiguration`, `TemplateDiscoveryService.assertTemplatesExist` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:128` |
| `bootstrapPlugin` | 2 | `resolvePluginContext`, `BootstrapService.bootstrap` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:23` |
| `runConformetryGenerator` | 2 | `resolvePluginService`, `PluginService.runGenerator` | `projects/ic-suite/conformetry/conformetry-nx/src/index.ts:83` |
| `validateExecutor` | 2 | `resolvePluginService`, `PluginService.runValidation` | `projects/ic-suite/conformetry/conformetry-nx/src/executors/validate/executor.ts:13` |
| `ScopeService.isProjectGroup` | 1 | `InstanceGroupService.isProjectScoped` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29` |
| `ScopeService.find(…)` | 1 | `ScopeService.isProjectGroup` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:94` |
| `ScopeService.filter(…)` | 1 | `ScopeService.isProjectGroup` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:120` |
| `ScopeService.filter(…)` | 1 | `ScopeService.some(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:129` |
| `ScopeService.some(…)` | 1 | `ScopeService.matchesProject` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:130` |
| `GeneratorService.buildGeneratorsManifest` | 1 | `GeneratorService.stringify` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:76` |
| `GeneratorService.buildSchemaProperties` | 1 | `ConfigurationService.describeInputs` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:133` |
| `GeneratorService.resolveScopedProjectNames` | 1 | `ScopeService.resolveScopedProjectNames` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:168` |
| `GeneratorService.map(…)` | 1 | `GeneratorService.buildGeneratorModule` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:215` |
| `ProjectsService.map(…)` | 1 | `ProjectsService.readProjectScope` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:116` |
| `BootstrapService.linkPlugin` | 1 | `BootstrapService.leadsTo` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:82` |
| `AdapterService.readFile` | 1 | `AdapterService.resolveTreePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:61` |
| `AdapterService.listDirectory` | 1 | `AdapterService.listDirectory` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:105` |
| `AdapterService.readFile` | 1 | `AdapterService.readFile` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:115` |
| `AdapterService.writeFile` | 1 | `AdapterService.resolveTreePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:122` |
| `InstancesService.flatMap(…)` | 1 | `ScopeService.resolveGroup` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:53` |
| `PatternsService.some(…)` | 1 | `InstanceDiscoveryDirectoriesService.matchesDirectoryPattern` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/modules/patterns/patterns.service.ts:47` |
| `PathsService.filter(…)` | 1 | `InstanceGroupService.isProjectScoped` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:142` |
| `PathsService.resolveExplicitDirectory` | 1 | `PatternsService.assertDirectoryAllowed` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:158` |
| `PathsService.resolveModuleParentPath` | 1 | `PathsService.toSorted(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:181` |
| `PathsService.resolveModulePath` | 1 | `PathsService.find(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:211` |
| `PathsService.resolveParentPath` | 1 | `ParentService.resolveParentDirectory` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:340` |
| `PathsService.find(…)` | 1 | `InstanceGroupService.isProjectScoped` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:407` |
| `PluginService.buildTemplateHashCommand` | 1 | `PluginService.buildTemplateHashProgram` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:243` |
| `resolveGeneratorService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:32` |
| `resolveOptionsService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:39` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:46` |
| `resolveProjectsService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:53` |
| `runBootstrapCli` | 1 | `bootstrapPlugin` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:64` |

</details>
<!-- callidescope:end -->
