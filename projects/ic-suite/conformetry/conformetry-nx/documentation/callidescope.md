<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/conformetry/conformetry-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 161 |
| Files | 54 |
| Calls traced | 220 |
| Call stacks | 24 |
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
🚀 validateExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/conformetry/conformetry-nx/src/executors/validate/executor.ts:11]
   ↳ Validates one project's instances against their conformetry templates.
  └─> PluginService.runValidation(args: RunValidationArguments): Promise<RunValidationResult> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:367]
     ↳ Validates one project's instances and renders the report, or says there were none.
    └─> RunService.validateInstances(args: ValidateInstancesArguments): ValidatedRun [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:446]
       ↳ Measures instances against the configured templates and renders the report.
      └─> ValidationService.validate(args: RunValidationArguments): RunValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:230]
         ↳ Validates every instance and returns the differences found.
        └─> ValidationService.map(…)(instance: MatchedInstance): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:247]
          └─> ValidationService.compareInstance(…): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:99]
             ↳ Checks one instance's files exist, then compares the documents the validators claim.
            └─> ValidationService.map(…)(validator: ConformetryLanguageValidator): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:112]
              └─> RunnerService.runValidator(args: RunLanguageValidatorArguments): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:98]
                 ↳ Compares the documents a validator claims and returns its aggregated result.
                └─> RunnerService.map(…)(document: PreparedValidationDocument): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:105]
                  └─> RunnerService.validateDocument(…): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:47]
                     ↳ Compares one document and keeps its findings with its requirement size.
                    └─> JupyterService.validateDocument(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:192]
                       ↳ Reports every notebook difference: envelope, missing cells, cell contents.
                      └─> JupyterService.map(…)(cell: PairedCells): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:213]
                        └─> JupyterService.reportMissingCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:115]
                           ↳ Reports a cell the notebook lacks, weighed against an empty instance.
                          └─> JupyterService.validateCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:146]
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
🚀 PluginService.runValidation(args: RunValidationArguments): Promise<RunValidationResult> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:367]
   ↳ Validates one project's instances and renders the report, or says there were none.
  └─> RunService.validateInstances(args: ValidateInstancesArguments): ValidatedRun [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:446]
     ↳ Measures instances against the configured templates and renders the report.
    └─> ValidationService.validate(args: RunValidationArguments): RunValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:230]
       ↳ Validates every instance and returns the differences found.
      └─> ValidationService.map(…)(instance: MatchedInstance): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:247]
        └─> ValidationService.compareInstance(…): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:99]
           ↳ Checks one instance's files exist, then compares the documents the validators claim.
          └─> ValidationService.map(…)(validator: ConformetryLanguageValidator): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:112]
            └─> RunnerService.runValidator(args: RunLanguageValidatorArguments): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:98]
               ↳ Compares the documents a validator claims and returns its aggregated result.
              └─> RunnerService.map(…)(document: PreparedValidationDocument): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:105]
                └─> RunnerService.validateDocument(…): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:47]
                   ↳ Compares one document and keeps its findings with its requirement size.
                  └─> JupyterService.validateDocument(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:192]
                     ↳ Reports every notebook difference: envelope, missing cells, cell contents.
                    └─> JupyterService.map(…)(cell: PairedCells): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:213]
                      └─> JupyterService.reportMissingCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:115]
                         ↳ Reports a cell the notebook lacks, weighed against an empty instance.
                        └─> JupyterService.validateCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:146]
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

**3. `anonymous`** — depth ≥ 15 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/conformetry/conformetry-nx/src/index.ts:43]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:255]
     ↳ Infers a validation target onto each project with instances. Empty targets still cost a task in every `run-many`.
    └─> PluginService.warnOfUncheckedInstances(args: FindUncheckedInstancesArguments): void [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:233]
       ↳ Says which instances no target checks.
      └─> InstancesService.findUncheckedInstances(args: FindUncheckedInstancesArguments): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:137]
         ↳ The instances no target checks, by workspace path: those of no project, then those of a project left out.
        └─> InstancesService.flatMap(…)(this: undefined, project: ProjectScope): Instance[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:144]
          └─> InstancesService.findProjectInstances(args: FindProjectInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:106]
             ↳ Expands the instance groups that apply to a project.
            └─> InstanceDiscoveryService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:137]
               ↳ Expands instance groups into the instances inside one folder.
              └─> InstanceDiscoveryLocatingService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:193]
                 ↳ Expands groups into the instances inside one folder.
                └─> InstanceDiscoveryLocatingService.flatMap(…)(this: undefined, group: ConformetryInstanceGroup): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:197]
                  └─> InstanceDiscoveryLocatingService.expandGroup(…): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:63]
                     ↳ Expands one group's globs, reusing an earlier expansion of the same request.
                    └─> InstanceDiscoveryLocatingService.findInstances(args: FindInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:229]
                       ↳ Expands every pattern into one instance per distinct path, name, and scope kind.
                      └─> InstanceDiscoveryLocatingService.globEntries(…): fs.Dirent<string>[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93]
                         ↳ Expands one pattern, leaving out every path an exclude glob matches.
                        └─> InstanceDiscoveryLocatingService.filter(…)(entry: fs.Dirent<string>): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:104]
                          └─> InstanceDiscoveryLocatingService.isExcluded(…): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:113]
                             ↳ Whether an exclude glob matches a found path, workspace-relative.
                            └─> InstanceDiscoveryLocatingService.some(…)(pattern: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:123]
```

<details>
<summary>21 more call stacks</summary>

**4. `PluginService.inferTargets`** — depth ≥ 14 · exported

```text
🚀 PluginService.inferTargets(args: InferTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:255]
   ↳ Infers a validation target onto each project with instances. Empty targets still cost a task in every `run-many`.
  └─> PluginService.warnOfUncheckedInstances(args: FindUncheckedInstancesArguments): void [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:233]
     ↳ Says which instances no target checks.
    └─> InstancesService.findUncheckedInstances(args: FindUncheckedInstancesArguments): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:137]
       ↳ The instances no target checks, by workspace path: those of no project, then those of a project left out.
      └─> InstancesService.flatMap(…)(this: undefined, project: ProjectScope): Instance[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:144]
        └─> InstancesService.findProjectInstances(args: FindProjectInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:106]
           ↳ Expands the instance groups that apply to a project.
          └─> InstanceDiscoveryService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:137]
             ↳ Expands instance groups into the instances inside one folder.
            └─> InstanceDiscoveryLocatingService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:193]
               ↳ Expands groups into the instances inside one folder.
              └─> InstanceDiscoveryLocatingService.flatMap(…)(this: undefined, group: ConformetryInstanceGroup): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:197]
                └─> InstanceDiscoveryLocatingService.expandGroup(…): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:63]
                   ↳ Expands one group's globs, reusing an earlier expansion of the same request.
                  └─> InstanceDiscoveryLocatingService.findInstances(args: FindInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:229]
                     ↳ Expands every pattern into one instance per distinct path, name, and scope kind.
                    └─> InstanceDiscoveryLocatingService.globEntries(…): fs.Dirent<string>[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93]
                       ↳ Expands one pattern, leaving out every path an exclude glob matches.
                      └─> InstanceDiscoveryLocatingService.filter(…)(entry: fs.Dirent<string>): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:104]
                        └─> InstanceDiscoveryLocatingService.isExcluded(…): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:113]
                           ↳ Whether an exclude glob matches a found path, workspace-relative.
                          └─> InstanceDiscoveryLocatingService.some(…)(pattern: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:123]
```

**5. `runConformetryGenerator`** — depth ≥ 14 · exported

```text
🚀 runConformetryGenerator(…): Promise<string[]> [projects/ic-suite/conformetry/conformetry-nx/src/index.ts:92]
   ↳ Runs one configured generator against an Nx tree.
  └─> PluginService.runGenerator(args: RunGeneratorArguments): Promise<string[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:316]
     ↳ Runs one configured generator against an Nx tree. Writes go to the tree, not disk, so `--dry-run` is honest.
    └─> PluginService.assertPluginInSync(args: { configurationPath: string; workspaceRoot: string; }): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:116]
       ↳ Fails fast when the plugin would run against a stale or broken setup.
      └─> PluginService.assertEmittedPluginCurrent(args: { configurationPath: string; workspaceRoot: string; }): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:84]
         ↳ Fails when the emitted Nx plugin no longer matches the configuration.
        └─> PluginService.emitExpectedPlugin(…): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:157]
           ↳ The files `nx sync` emits from a configuration: none unless its registration is the first.
          └─> GeneratorService.emitPlugin(args: EmitPluginArguments): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:198]
             ↳ Returns every file the consumer's generator plugin consists of.
            └─> GeneratorService.map(…)(…): { content: string; filePath: string; } [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:224]
              └─> GeneratorService.resolveScopedProjectNames(…): string[] | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:168]
                 ↳ The projects a generator's tagged groups admit, or nothing when it has none.
                └─> ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:119]
                   ↳ The projects a generator's tagged groups admit, by name and sorted.
                  └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:132]
                    └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:133]
                      └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
                         ↳ Returns whether a group applies to a project. It must carry every tag of the group; `name:<project>` is implied.
                        └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
                           ↳ Whether a group locates its instances by project tag.
                          └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
                             ↳ Whether a group locates its instances inside the hosts its tags select.
```

**6. `PluginService.runGenerator`** — depth ≥ 13 · exported

```text
🚀 PluginService.runGenerator(args: RunGeneratorArguments): Promise<string[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:316]
   ↳ Runs one configured generator against an Nx tree. Writes go to the tree, not disk, so `--dry-run` is honest.
  └─> PluginService.assertPluginInSync(args: { configurationPath: string; workspaceRoot: string; }): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:116]
     ↳ Fails fast when the plugin would run against a stale or broken setup.
    └─> PluginService.assertEmittedPluginCurrent(args: { configurationPath: string; workspaceRoot: string; }): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:84]
       ↳ Fails when the emitted Nx plugin no longer matches the configuration.
      └─> PluginService.emitExpectedPlugin(…): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:157]
         ↳ The files `nx sync` emits from a configuration: none unless its registration is the first.
        └─> GeneratorService.emitPlugin(args: EmitPluginArguments): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:198]
           ↳ Returns every file the consumer's generator plugin consists of.
          └─> GeneratorService.map(…)(…): { content: string; filePath: string; } [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:224]
            └─> GeneratorService.resolveScopedProjectNames(…): string[] | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:168]
               ↳ The projects a generator's tagged groups admit, or nothing when it has none.
              └─> ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:119]
                 ↳ The projects a generator's tagged groups admit, by name and sorted.
                └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:132]
                  └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:133]
                    └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
                       ↳ Returns whether a group applies to a project. It must carry every tag of the group; `name:<project>` is implied.
                      └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
                         ↳ Whether a group locates its instances by project tag.
                        └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
                           ↳ Whether a group locates its instances inside the hosts its tags select.
```

**7. `runBootstrapCli`** — depth ≥ 13 · exported

```text
🚀 runBootstrapCli(workspaceRoot: string): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:66]
   ↳ Bootstraps the plugin, warning rather than failing the install.
  └─> bootstrapPlugin(workspaceRoot: string): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:25]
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
              └─> ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:119]
                 ↳ The projects a generator's tagged groups admit, by name and sorted.
                └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:132]
                  └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:133]
                    └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
                       ↳ Returns whether a group applies to a project. It must carry every tag of the group; `name:<project>` is implied.
                      └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
                         ↳ Whether a group locates its instances by project tag.
                        └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
                           ↳ Whether a group locates its instances inside the hosts its tags select.
```

**8. `InstancesService.findUncheckedInstances`** — depth ≥ 12 · exported

```text
🚀 InstancesService.findUncheckedInstances(args: FindUncheckedInstancesArguments): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:137]
   ↳ The instances no target checks, by workspace path: those of no project, then those of a project left out.
  └─> InstancesService.flatMap(…)(this: undefined, project: ProjectScope): Instance[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:144]
    └─> InstancesService.findProjectInstances(args: FindProjectInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:106]
       ↳ Expands the instance groups that apply to a project.
      └─> InstanceDiscoveryService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:137]
         ↳ Expands instance groups into the instances inside one folder.
        └─> InstanceDiscoveryLocatingService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:193]
           ↳ Expands groups into the instances inside one folder.
          └─> InstanceDiscoveryLocatingService.flatMap(…)(this: undefined, group: ConformetryInstanceGroup): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:197]
            └─> InstanceDiscoveryLocatingService.expandGroup(…): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:63]
               ↳ Expands one group's globs, reusing an earlier expansion of the same request.
              └─> InstanceDiscoveryLocatingService.findInstances(args: FindInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:229]
                 ↳ Expands every pattern into one instance per distinct path, name, and scope kind.
                └─> InstanceDiscoveryLocatingService.globEntries(…): fs.Dirent<string>[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93]
                   ↳ Expands one pattern, leaving out every path an exclude glob matches.
                  └─> InstanceDiscoveryLocatingService.filter(…)(entry: fs.Dirent<string>): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:104]
                    └─> InstanceDiscoveryLocatingService.isExcluded(…): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:113]
                       ↳ Whether an exclude glob matches a found path, workspace-relative.
                      └─> InstanceDiscoveryLocatingService.some(…)(pattern: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:123]
```

**9. `bootstrapPlugin`** — depth ≥ 12 · exported

```text
🚀 bootstrapPlugin(workspaceRoot: string): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:25]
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
            └─> ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:119]
               ↳ The projects a generator's tagged groups admit, by name and sorted.
              └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:132]
                └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:133]
                  └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
                     ↳ Returns whether a group applies to a project. It must carry every tag of the group; `name:<project>` is implied.
                    └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
                       ↳ Whether a group locates its instances by project tag.
                      └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
                         ↳ Whether a group locates its instances inside the hosts its tags select.
```

**10. `InstancesService.findInstancesByProject`** — depth ≥ 11 · exported

```text
🚀 InstancesService.findInstancesByProject(…): Map<string, Instance[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:86]
   ↳ The instances of each project that has any, by the project's folder.
  └─> InstancesService.findProjectInstances(args: FindProjectInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:106]
     ↳ Expands the instance groups that apply to a project.
    └─> InstanceDiscoveryService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:137]
       ↳ Expands instance groups into the instances inside one folder.
      └─> InstanceDiscoveryLocatingService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:193]
         ↳ Expands groups into the instances inside one folder.
        └─> InstanceDiscoveryLocatingService.flatMap(…)(this: undefined, group: ConformetryInstanceGroup): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:197]
          └─> InstanceDiscoveryLocatingService.expandGroup(…): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:63]
             ↳ Expands one group's globs, reusing an earlier expansion of the same request.
            └─> InstanceDiscoveryLocatingService.findInstances(args: FindInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:229]
               ↳ Expands every pattern into one instance per distinct path, name, and scope kind.
              └─> InstanceDiscoveryLocatingService.globEntries(…): fs.Dirent<string>[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93]
                 ↳ Expands one pattern, leaving out every path an exclude glob matches.
                └─> InstanceDiscoveryLocatingService.filter(…)(entry: fs.Dirent<string>): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:104]
                  └─> InstanceDiscoveryLocatingService.isExcluded(…): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:113]
                     ↳ Whether an exclude glob matches a found path, workspace-relative.
                    └─> InstanceDiscoveryLocatingService.some(…)(pattern: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:123]
```

**11. `InstancesService.findProjectInstances`** — depth ≥ 10 · exported

```text
🚀 InstancesService.findProjectInstances(args: FindProjectInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:106]
   ↳ Expands the instance groups that apply to a project.
  └─> InstanceDiscoveryService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:137]
     ↳ Expands instance groups into the instances inside one folder.
    └─> InstanceDiscoveryLocatingService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:193]
       ↳ Expands groups into the instances inside one folder.
      └─> InstanceDiscoveryLocatingService.flatMap(…)(this: undefined, group: ConformetryInstanceGroup): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:197]
        └─> InstanceDiscoveryLocatingService.expandGroup(…): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:63]
           ↳ Expands one group's globs, reusing an earlier expansion of the same request.
          └─> InstanceDiscoveryLocatingService.findInstances(args: FindInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:229]
             ↳ Expands every pattern into one instance per distinct path, name, and scope kind.
            └─> InstanceDiscoveryLocatingService.globEntries(…): fs.Dirent<string>[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93]
               ↳ Expands one pattern, leaving out every path an exclude glob matches.
              └─> InstanceDiscoveryLocatingService.filter(…)(entry: fs.Dirent<string>): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:104]
                └─> InstanceDiscoveryLocatingService.isExcluded(…): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:113]
                   ↳ Whether an exclude glob matches a found path, workspace-relative.
                  └─> InstanceDiscoveryLocatingService.some(…)(pattern: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:123]
```

**12. `syncGenerator`** — depth ≥ 10 · exported

```text
🚀 syncGenerator(tree: Tree, options?: SyncGeneratorOptions): Promise<SyncGeneratorResult> [projects/ic-suite/conformetry/conformetry-nx/src/generators/sync/generator.ts:33]
   ↳ Regenerates the workspace's conformetry generator plugin.
  └─> GeneratorService.emitPlugin(args: EmitPluginArguments): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:198]
     ↳ Returns every file the consumer's generator plugin consists of.
    └─> GeneratorService.map(…)(…): { content: string; filePath: string; } [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:224]
      └─> GeneratorService.resolveScopedProjectNames(…): string[] | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:168]
         ↳ The projects a generator's tagged groups admit, or nothing when it has none.
        └─> ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:119]
           ↳ The projects a generator's tagged groups admit, by name and sorted.
          └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:132]
            └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:133]
              └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
                 ↳ Returns whether a group applies to a project. It must carry every tag of the group; `name:<project>` is implied.
                └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
                   ↳ Whether a group locates its instances by project tag.
                  └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
                     ↳ Whether a group locates its instances inside the hosts its tags select.
```

**13. `ScopeService.resolveScopedProjectNames`** — depth 6 · exported

```text
🚀 ScopeService.resolveScopedProjectNames(…): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:119]
   ↳ The projects a generator's tagged groups admit, by name and sorted.
  └─> ScopeService.filter(…)(project: ProjectScope): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:132]
    └─> ScopeService.some(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:133]
      └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
         ↳ Returns whether a group applies to a project. It must carry every tag of the group; `name:<project>` is implied.
        └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
           ↳ Whether a group locates its instances by project tag.
          └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
             ↳ Whether a group locates its instances inside the hosts its tags select.
```

**14. `ScopeService.resolveGroup`** — depth 4 · exported

```text
🚀 ScopeService.resolveGroup(…): ConformetryInstanceGroup[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:61]
   ↳ Resolves one group against a project, into workspace-relative globs.
  └─> ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
     ↳ Returns whether a group applies to a project. It must carry every tag of the group; `name:<project>` is implied.
    └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
       ↳ Whether a group locates its instances by project tag.
      └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
         ↳ Whether a group locates its instances inside the hosts its tags select.
```

**15. `ScopeService.resolveScopedDirectory`** — depth 4 · exported

```text
🚀 ScopeService.resolveScopedDirectory(groups: ConformetryInstanceGroup[]): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:94]
   ↳ The folder a group's first glob points at.
  └─> ScopeService.find(…)(entry: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:97]
    └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
       ↳ Whether a group locates its instances by project tag.
      └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
         ↳ Whether a group locates its instances inside the hosts its tags select.
```

**16. `ScopeService.matchesProject`** — depth 3 · exported

```text
🚀 ScopeService.matchesProject(args: { group: ConformetryInstanceGroup; project: ProjectScope; }): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40]
   ↳ Returns whether a group applies to a project. It must carry every tag of the group; `name:<project>` is implied.
  └─> ScopeService.isProjectGroup(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29]
     ↳ Whether a group locates its instances by project tag.
    └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
       ↳ Whether a group locates its instances inside the hosts its tags select.
```

**17. `OptionsService.resolveConfigurationPath`** — depth ≥ 3 · exported

```text
🚀 OptionsService.resolveConfigurationPath(…): string [projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:87]
   ↳ Reads the configuration path the run was given, or refuses.
  └─> ConfigurationService.requireConfigurationPath(value: string | undefined, surface: string): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:182]
     ↳ Returns the configuration path, or throws when it is absent or blank. `surface` names where the path was expected.
    └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:19]
```

**18. `OptionsService.resolvePluginOptions`** — depth ≥ 3 · exported

```text
🚀 OptionsService.resolvePluginOptions(options: unknown, surface?: string): ConformetryPluginOptions [projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:129]
   ↳ Resolves the effective plugin options from an untrusted value.
  └─> ConfigurationService.requireConfigurationPath(value: string | undefined, surface: string): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:182]
     ↳ Returns the configuration path, or throws when it is absent or blank. `surface` names where the path was expected.
    └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:19]
```

**19. `AdapterService.listDirectory`** — depth 3 · orphan-root

```text
🚀 AdapterService.listDirectory(directoryPath: string): Promise<DirectoryEntry[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:105]
  └─> AdapterService.listDirectory(…): Promise<DirectoryEntry[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:35]
     ↳ Lists a directory through the tree inside the workspace. Lets a generator see edits made earlier in the same run.
    └─> AdapterService.resolveTreePath(args: { directoryPath: string; workspaceRoot: string; }): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:82]
       ↳ Converts an absolute path to the workspace-relative form a `Tree` uses, or returns `undefined` when the path lies…
```

**20. `AdapterService.readFile`** — depth 3 · orphan-root

```text
🚀 AdapterService.readFile(filePath: string): Promise<string> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:115]
  └─> AdapterService.readFile(…): Promise<string> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:61]
     ↳ Reads a file through the tree when possible, the filesystem otherwise.
    └─> AdapterService.resolveTreePath(args: { directoryPath: string; workspaceRoot: string; }): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:82]
       ↳ Converts an absolute path to the workspace-relative form a `Tree` uses, or returns `undefined` when the path lies…
```

**21. `OptionsService.readRegisteredConfigurationPath`** — depth 2 · exported

```text
🚀 OptionsService.readRegisteredConfigurationPath(nxConfiguration: unknown): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:48]
   ↳ Reads this plugin's `configurationPath` out of an `nx.json`, if it names one.
  └─> OptionsService.isUnknownArray(value: unknown): value is unknown[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:31]
     ↳ Narrows an untrusted value to an array without widening it to `any`.
```

**22. `resolvePluginService`** — depth 2 · exported

```text
🚀 resolvePluginService(): Promise<PluginService> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:48]
   ↳ Resolves the service backing target inference, generation, and validation.
  └─> resolvePluginContext(): Promise<INestApplicationContext> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:90]
     ↳ Builds, or returns, this process's application context.
```

**23. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(entries: unknown[]): string[] [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.constants.ts:15]
  └─> filter(…)(entry: unknown): entry is string [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.constants.ts:16]
```

**24. `AdapterService.writeFile`** — depth 2 · orphan-root

```text
🚀 AdapterService.writeFile(filePath: string, content: string): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:122]
  └─> AdapterService.resolveTreePath(args: { directoryPath: string; workspaceRoot: string; }): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:82]
     ↳ Converts an absolute path to the workspace-relative form a `Tree` uses, or returns `undefined` when the path lies…
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PathsService.resolveGenerationPath` | 8 | `PathsService.resolveAllowedDirectories`, `PathsService.resolveExplicitDirectory`, `PathsService.resolveNewProjectPath`, `ProjectsService.findProject`, `InstancesService.findProjectInstances`, `ConfigurationService.loadConformetryConfiguration`, `PathsService.resolveNamedUnitPath`, `PathsService.resolveProjectParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:448` |
| `CacheInputsService.listShared` | 8 | `CacheInputsService.map(…)`, `ConfigurationSourcesService.list`, `CacheInputsService.map(…)`, `CacheInputsService.map(…)`, `CacheInputsService.filter(…)`, `CacheInputsService.map(…)`, `CacheInputsService.buildHashCommands`, `CacheInputsService.buildMark` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/cache-inputs/cache-inputs.service.ts:85` |
| `PluginService.inferTargets` | 8 | `PluginService.resolveOptions`, `ConfigurationService.loadConformetryConfiguration`, `ProjectsService.readProjects`, `PluginService.warnOfUncheckedInstances`, `CacheInputsService.list`, `PluginService.emitExpectedPlugin`, `InstancesService.findInstancesByProject`, `PluginService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:255` |

<details>
<summary>88 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PluginService.runGenerator` | 8 | `PluginService.resolveOptions`, `PluginService.assertPluginInSync`, `PluginService.resolveGeneratorDefinition`, `AdapterService.createAdapters`, `OptionsService.resolveGeneratorInputs`, `RunService.generateInstance`, `PathsService.resolveGenerationPath`, `ConfigurationService.describeInputs` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:316` |
| `PluginService.runValidation` | 8 | `ConfigurationService.parseThresholdOption`, `PluginService.resolveOptions`, `CacheInputsService.assertInputsInferred`, `PluginService.assertPluginInSync`, `ConfigurationService.loadConformetryConfiguration`, `ProjectsService.readProject`, `InstancesService.findProjectInstances`, `RunService.validateInstances` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:367` |
| `syncGenerator` | 8 | `resolveGeneratorService`, `resolveOptionsService`, `resolveProjectsService`, `GeneratorService.emitPlugin`, `OptionsService.resolveConfigurationPath`, `readNxConfiguration`, `ProjectsService.listWorkspaceProjects`, `assign(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/generators/sync/generator.ts:33` |
| `GeneratorService.emitPlugin` | 6 | `ConfigurationService.loadConformetryConfiguration`, `GeneratorService.toSorted(…)`, `GeneratorService.buildGeneratorsManifest`, `GeneratorService.map(…)`, `GeneratorService.map(…)`, `GeneratorService.stringify` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:198` |
| `PathsService.resolveAllowedDirectories` | 6 | `ConfigurationService.loadConformetryConfiguration`, `PathsService.flatMap(…)`, `PathsService.filter(…)`, `PathsService.find(…)`, `PathsService.some(…)`, `PathsService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:127` |
| `ProjectsService.readProjects` | 5 | `WorkspaceProjectService.findProjects`, `WorkspaceProjectService.listCurrentProjects`, `ProjectsService.filter(…)`, `ProjectsService.map(…)`, `ProjectsService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:139` |
| `InstancesService.findProjectInstances` | 5 | `WorkspaceProjectService.listProjects`, `InstancesService.filter(…)`, `InstanceDiscoveryService.findGroupInstances`, `InstancesService.flatMap(…)`, `InstancesService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:106` |
| `PathsService.resolveScope` | 5 | `ConfigurationService.loadConformetryConfiguration`, `PathsService.find(…)`, `ScopeService.resolveScopedDirectory`, `PathsService.find(…)`, `ParentService.resolveChildFolder` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:391` |
| `ScopeService.resolveScopedProjectNames` | 4 | `ScopeService.filter(…)`, `ScopeService.toSorted(…)`, `ScopeService.map(…)`, `ScopeService.filter(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:119` |
| `BootstrapService.emitPluginFiles` | 4 | `GeneratorService.emitPlugin`, `OptionsService.resolveConfigurationPath`, `ProjectsService.readNxConfiguration`, `ProjectsService.listWorkspaceProjects` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:47` |
| `InstancesService.findHolder` | 4 | `InstanceDiscoveryService.resolveInstanceFolder`, `InstancesService.toSorted(…)`, `InstancesService.filter(…)`, `InstancesService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:39` |
| `InstancesService.findOrphanInstances` | 4 | `InstancesService.filter(…)`, `InstanceDiscoveryService.findGroupInstances`, `InstanceDiscoveryService.readWorkspaceGroups`, `InstancesService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:59` |
| `PathsService.resolveNewProjectPath` | 4 | `InstanceDiscoveryDirectoriesService.staticDirectoryPrefix`, `missingDirectoryError`, `PathsService.resolveTypeDirectoryPath`, `PatternsService.assertDirectoryAllowed` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:296` |
| `CacheInputsService.assertInputsInferred` | 4 | `CacheInputsService.flatMap(…)`, `CacheInputsService.buildMark`, `CacheInputsService.some(…)`, `CacheInputsService.readWorkspacePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/cache-inputs/cache-inputs.service.ts:121` |
| `ScopeService.resolveGroup` | 3 | `ScopeService.matchesProject`, `ScopeService.isProjectGroup`, `ScopeService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:61` |
| `GeneratorService.buildSchema` | 3 | `GeneratorService.stringify`, `GeneratorService.buildSchemaProperties`, `ConfigurationService.describeInputs` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:111` |
| `ProjectsService.listWorkspaceProjects` | 3 | `ProjectsService.toSorted(…)`, `ProjectsService.map(…)`, `WorkspaceProjectService.listProjects` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:80` |
| `BootstrapService.bootstrap` | 3 | `BootstrapService.emitPluginFiles`, `BootstrapService.writePlugin`, `BootstrapService.linkPlugin` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:143` |
| `AdapterService.listDirectory` | 3 | `AdapterService.resolveTreePath`, `AdapterService.map(…)`, `AdapterService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:35` |
| `InstancesService.findUncheckedInstances` | 3 | `InstancesService.map(…)`, `InstancesService.findOrphanInstances`, `InstancesService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:137` |
| `CacheInputsService.buildHashCommands` | 3 | `CacheInputsService.replace(…)`, `CacheInputsService.replace(…)`, `CacheInputsService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/cache-inputs/cache-inputs.service.ts:53` |
| `CacheInputsService.list` | 3 | `CacheInputsService.listShared`, `TemplateDiscoveryService.collectTemplates`, `CacheInputsService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/cache-inputs/cache-inputs.service.ts:149` |
| `CacheInputsService.map(…)` | 3 | `CacheInputsService.map(…)`, `InstanceDiscoveryService.findDescribedFiles`, `CacheInputsService.buildHashCommands` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/cache-inputs/cache-inputs.service.ts:157` |
| `PluginService.resolveGeneratorDefinition` | 3 | `ConfigurationService.loadConformetryConfiguration`, `PluginService.find(…)`, `PluginService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:184` |
| `anonymous` | 3 | `resolvePluginService`, `PluginService.inferTargets`, `flatMap(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/index.ts:43` |
| `ScopeService.matchesProject` | 2 | `ScopeService.isProjectGroup`, `ScopeService.every(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40` |
| `ScopeService.resolveScopedDirectory` | 2 | `ScopeService.find(…)`, `ScopeService.findIndex(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:94` |
| `GeneratorService.map(…)` | 2 | `GeneratorService.buildSchema`, `GeneratorService.resolveScopedProjectNames` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:224` |
| `OptionsService.readRegisteredConfigurationPath` | 2 | `OptionsService.isUnknownArray`, `OptionsService.readString` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:48` |
| `OptionsService.resolveConfigurationPath` | 2 | `ConfigurationService.requireConfigurationPath`, `OptionsService.readRegisteredConfigurationPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:87` |
| `OptionsService.resolvePluginOptions` | 2 | `ConfigurationService.requireConfigurationPath`, `OptionsService.readString` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:129` |
| `ProjectsService.findProject` | 2 | `ProjectsService.find(…)`, `ProjectsService.listWorkspaceProjects` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:61` |
| `ProjectsService.readProject` | 2 | `ProjectsService.readManifest`, `ProjectsService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:103` |
| `PatternsService.assertDirectoryAllowed` | 2 | `PatternsService.some(…)`, `InputError.constructor` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/modules/patterns/patterns.service.ts:31` |
| `PathsService.requireModulePath` | 2 | `PathsService.resolveModulePath`, `PathsService.resolveNestedModulePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:67` |
| `PathsService.requireParentPath` | 2 | `PathsService.resolveScope`, `PathsService.resolveParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:97` |
| `PathsService.resolveNamedUnitPath` | 2 | `PathsService.requireParentPath`, `PathsService.requireModulePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:231` |
| `PathsService.resolveNestedModulePath` | 2 | `PathsService.resolveScope`, `PathsService.resolveParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:268` |
| `PathsService.resolveProjectParentPath` | 2 | `PathsService.resolveScope`, `PathsService.resolveModuleParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:366` |
| `PluginService.assertEmittedPluginCurrent` | 2 | `PluginService.emitExpectedPlugin`, `ProjectsService.listWorkspaceProjects` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:84` |
| `PluginService.assertPluginInSync` | 2 | `PluginService.assertTemplatesExist`, `PluginService.assertEmittedPluginCurrent` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:116` |
| `PluginService.assertTemplatesExist` | 2 | `ConfigurationService.loadConformetryConfiguration`, `TemplateDiscoveryService.assertTemplatesExist` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:129` |
| `PluginService.emitExpectedPlugin` | 2 | `PluginService.readRegisteredPath`, `GeneratorService.emitPlugin` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:157` |
| `PluginService.readRegisteredPath` | 2 | `OptionsService.readRegisteredConfigurationPath`, `ProjectsService.readNxConfiguration` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:177` |
| `PluginService.resolveOptions` | 2 | `PluginService.readRegisteredPath`, `OptionsService.resolvePluginOptions` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:213` |
| `bootstrapPlugin` | 2 | `resolvePluginContext`, `BootstrapService.bootstrap` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:25` |
| `runConformetryGenerator` | 2 | `resolvePluginService`, `PluginService.runGenerator` | `projects/ic-suite/conformetry/conformetry-nx/src/index.ts:92` |
| `validateExecutor` | 2 | `resolvePluginService`, `PluginService.runValidation` | `projects/ic-suite/conformetry/conformetry-nx/src/executors/validate/executor.ts:11` |
| `ScopeService.isProjectGroup` | 1 | `InstanceGroupService.isProjectScoped` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:29` |
| `ScopeService.find(…)` | 1 | `ScopeService.isProjectGroup` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:97` |
| `ScopeService.filter(…)` | 1 | `ScopeService.isProjectGroup` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:123` |
| `ScopeService.filter(…)` | 1 | `ScopeService.some(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:132` |
| `ScopeService.some(…)` | 1 | `ScopeService.matchesProject` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:133` |
| `GeneratorService.buildGeneratorsManifest` | 1 | `GeneratorService.stringify` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:76` |
| `GeneratorService.buildSchemaProperties` | 1 | `ConfigurationService.describeInputs` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:133` |
| `GeneratorService.resolveScopedProjectNames` | 1 | `ScopeService.resolveScopedProjectNames` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:168` |
| `GeneratorService.map(…)` | 1 | `GeneratorService.buildGeneratorModule` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:215` |
| `transform(…)` | 1 | `filter(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.constants.ts:15` |
| `ProjectsService.map(…)` | 1 | `ProjectsService.readProject` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:83` |
| `ProjectsService.map(…)` | 1 | `ProjectsService.readProject` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:149` |
| `ProjectsService.map(…)` | 1 | `ProjectsService.readProject` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:153` |
| `BootstrapService.linkPlugin` | 1 | `BootstrapService.leadsTo` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:82` |
| `AdapterService.readFile` | 1 | `AdapterService.resolveTreePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:61` |
| `AdapterService.listDirectory` | 1 | `AdapterService.listDirectory` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:105` |
| `AdapterService.readFile` | 1 | `AdapterService.readFile` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:115` |
| `AdapterService.writeFile` | 1 | `AdapterService.resolveTreePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:122` |
| `InstancesService.filter(…)` | 1 | `InstancesService.findHolder` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:77` |
| `InstancesService.findInstancesByProject` | 1 | `InstancesService.findProjectInstances` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:86` |
| `InstancesService.flatMap(…)` | 1 | `ScopeService.resolveGroup` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:120` |
| `InstancesService.filter(…)` | 1 | `InstancesService.findHolder` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:128` |
| `InstancesService.flatMap(…)` | 1 | `InstancesService.findProjectInstances` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:144` |
| `PatternsService.some(…)` | 1 | `InstanceDiscoveryDirectoriesService.matchesDirectoryPattern` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/modules/patterns/patterns.service.ts:47` |
| `PathsService.filter(…)` | 1 | `InstanceGroupService.isProjectScoped` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:144` |
| `PathsService.resolveExplicitDirectory` | 1 | `PatternsService.assertDirectoryAllowed` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:160` |
| `PathsService.resolveModuleParentPath` | 1 | `PathsService.toSorted(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:183` |
| `PathsService.resolveModulePath` | 1 | `PathsService.find(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:213` |
| `PathsService.resolveParentPath` | 1 | `ParentService.resolveParentDirectory` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:342` |
| `PathsService.find(…)` | 1 | `InstanceGroupService.isProjectScoped` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:409` |
| `CacheInputsService.flatMap(…)` | 1 | `CacheInputsService.buildHashCommands` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/cache-inputs/cache-inputs.service.ts:73` |
| `CacheInputsService.buildMark` | 1 | `CacheInputsService.readWorkspacePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/cache-inputs/cache-inputs.service.ts:78` |
| `CacheInputsService.map(…)` | 1 | `CacheInputsService.readWorkspacePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/cache-inputs/cache-inputs.service.ts:88` |
| `CacheInputsService.map(…)` | 1 | `CacheInputsService.readWorkspacePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/cache-inputs/cache-inputs.service.ts:160` |
| `PluginService.warnOfUncheckedInstances` | 1 | `InstancesService.findUncheckedInstances` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:233` |
| `resolveGeneratorService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:34` |
| `resolveOptionsService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:41` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:48` |
| `resolveProjectsService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:55` |
| `runBootstrapCli` | 1 | `bootstrapPlugin` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:66` |

</details>
<!-- callidescope:end -->
