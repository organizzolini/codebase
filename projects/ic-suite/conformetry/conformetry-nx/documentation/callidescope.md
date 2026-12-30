<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/conformetry/conformetry-nx`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 129 |
| Files | 50 |
| Calls traced | 166 |
| Call stacks | 8 |
| Deepest stack | 15 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 15 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `validateExecutor`** — depth ≥ 15 · orphan-root

```text
🚀 validateExecutor(…): Promise<{ success: boolean; }> [projects/ic-suite/conformetry/conformetry-nx/src/executors/validate/executor.ts:13]
   ↳ Validates one project's instances against their conformetry templates.
  └─> PluginService.runValidation(args: RunValidationArguments): Promise<RunValidationResult> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:404]
     ↳ Validates one project's instances and renders the report.
    └─> RunService.validateInstances(args: ValidateInstancesArguments): ValidatedRun [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:437]
       ↳ Measures instances against the configured templates and renders the report.
      └─> ValidationService.validate(args: RunValidationArguments): RunValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:217]
         ↳ Validates every instance and returns the differences found.
        └─> InstanceDiscoveryService.matchInstances(…): ResolvedInstances [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:118]
           ↳ Resolves every instance to the template, or templates, that explain it.
          └─> InstanceDiscoveryMatchingService.matchInstances(…): ResolvedInstances [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:100]
             ↳ Resolves every instance to the template, or templates, that explain it.
            └─> InstanceDiscoveryMatchingService.matchTemplates(…): TemplateMatch[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:158]
               ↳ Weighs every template sharing a file with the instance, best-first.
              └─> InstanceDiscoveryMatchingService.map(…)(…): { matchedFileCount: number; matchRatio: number; template: TemplateDefinition; placeholderValues: Substitutions; substitutions: Substitutions; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:164]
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

**2. `runConformetryGenerator`** — depth ≥ 13 · exported-function

```text
🚀 runConformetryGenerator(…): Promise<string[]> [projects/ic-suite/conformetry/conformetry-nx/src/index.ts:83]
   ↳ Runs one configured generator against an Nx tree.
  └─> PluginService.runGenerator(args: RunGeneratorArguments): Promise<string[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:353]
     ↳ Runs one configured generator against an Nx tree. Writes go to the tree, not disk, so `--dry-run` is honest.
    └─> PluginService.assertPluginInSync(args: { configurationPath: string; workspaceRoot: string; }): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:116]
       ↳ Fails fast when the plugin would run against a stale or broken setup.
      └─> PluginService.assertEmittedPluginCurrent(args: { configurationPath: string; workspaceRoot: string; }): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:82]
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

**3. `runBootstrapCli`** — depth ≥ 13 · orphan-root

```text
🚀 runBootstrapCli(workspaceRoot: string): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:64]
   ↳ Bootstraps the plugin, warning rather than failing the install.
  └─> bootstrapPlugin(workspaceRoot: string): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:23]
     ↳ Emits the generator plugin and links it for Nx.
    └─> BootstrapService.bootstrap(workspaceRoot: string): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:166]
       ↳ Emits the generator plugin and links it for Nx.
      └─> BootstrapService.emitPluginFiles(workspaceRoot: string): Promise<EmittedFile[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:49]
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
<summary>5 more call stacks</summary>

**4. `anonymous`** — depth ≥ 12 · orphan-root

```text
🚀 anonymous(…): Promise<CreateNodesResultArray> [projects/ic-suite/conformetry/conformetry-nx/src/index.ts:43]
  └─> PluginService.inferTargets(args: InferTargetsArguments): Promise<Map<string, InferredTargets>> [projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:283]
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

**5. `syncGenerator`** — depth ≥ 10 · orphan-root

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

**6. `AdapterService.listDirectory`** — depth 3 · orphan-root

```text
🚀 AdapterService.listDirectory(directoryPath: string): Promise<DirectoryEntry[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:105]
  └─> AdapterService.listDirectory(…): Promise<DirectoryEntry[]> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:35]
     ↳ Lists a directory through the tree inside the workspace. Lets a generator see edits made earlier in the same run.
    └─> AdapterService.resolveTreePath(args: { directoryPath: string; workspaceRoot: string; }): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:82]
       ↳ Converts an absolute path to the workspace-relative form a `Tree` uses, or returns `undefined` when the path lies…
```

**7. `AdapterService.readFile`** — depth 3 · orphan-root

```text
🚀 AdapterService.readFile(filePath: string): Promise<string> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:115]
  └─> AdapterService.readFile(…): Promise<string> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:61]
     ↳ Reads a file through the tree when possible, the filesystem otherwise.
    └─> AdapterService.resolveTreePath(args: { directoryPath: string; workspaceRoot: string; }): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:82]
       ↳ Converts an absolute path to the workspace-relative form a `Tree` uses, or returns `undefined` when the path lies…
```

**8. `AdapterService.writeFile`** — depth 2 · orphan-root

```text
🚀 AdapterService.writeFile(filePath: string, content: string): Promise<void> [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:122]
  └─> AdapterService.resolveTreePath(args: { directoryPath: string; workspaceRoot: string; }): string | undefined [projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:82]
     ↳ Converts an absolute path to the workspace-relative form a `Tree` uses, or returns `undefined` when the path lies…
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PluginService.runGenerator` | 8 | `PluginService.resolveOptions`, `PluginService.assertPluginInSync`, `PluginService.resolveGeneratorDefinition`, `AdapterService.createAdapters`, `OptionsService.resolveGeneratorInputs`, `RunService.generateInstance`, `PathsService.resolveGenerationPath`, `ConfigurationService.describeInputs` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:353` |
| `syncGenerator` | 8 | `resolveGeneratorService`, `resolveOptionsService`, `resolveProjectsService`, `GeneratorService.emitPlugin`, `OptionsService.resolveConfigurationPath`, `readNxConfiguration`, `ProjectsService.listWorkspaceProjects`, `assign(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/generators/sync/generator.ts:31` |
| `GeneratorService.emitPlugin` | 6 | `ConfigurationService.loadConformetryConfiguration`, `GeneratorService.toSorted(…)`, `GeneratorService.buildGeneratorsManifest`, `GeneratorService.map(…)`, `GeneratorService.map(…)`, `GeneratorService.stringify` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:198` |

<details>
<summary>67 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PathsService.resolveAllowedDirectories` | 6 | `ConfigurationService.loadConformetryConfiguration`, `PathsService.flatMap(…)`, `PathsService.filter(…)`, `PathsService.find(…)`, `PathsService.some(…)`, `PathsService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:125` |
| `PathsService.resolveGenerationPath` | 6 | `PathsService.resolveAllowedDirectories`, `PathsService.resolveExplicitDirectory`, `PathsService.resolveNewProjectPath`, `InstancesService.findProjectInstances`, `PathsService.resolveNamedUnitPath`, `PathsService.resolveProjectParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:446` |
| `PathsService.resolveScope` | 5 | `ConfigurationService.loadConformetryConfiguration`, `PathsService.find(…)`, `ScopeService.resolveScopedDirectory`, `PathsService.find(…)`, `ParentService.resolveChildFolder` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:389` |
| `PluginService.inferTargets` | 5 | `PluginService.resolveOptions`, `PluginService.resolveTemplateInputs`, `PluginService.filter(…)`, `ProjectsService.readProjectScope`, `InstancesService.findProjectInstances` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:283` |
| `PluginService.runValidation` | 5 | `PluginService.resolveOptions`, `PluginService.assertPluginInSync`, `RunService.validateInstances`, `ConfigurationService.loadConformetryConfiguration`, `InstancesService.findProjectInstances` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:404` |
| `ScopeService.resolveScopedProjectNames` | 4 | `ScopeService.filter(…)`, `ScopeService.toSorted(…)`, `ScopeService.map(…)`, `ScopeService.filter(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:116` |
| `ProjectsService.listWorkspaceProjects` | 4 | `ProjectsService.toSorted(…)`, `ProjectsService.map(…)`, `ProjectsService.listProjectConfigurationFiles`, `ProjectsService.readIgnoredPaths` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:108` |
| `BootstrapService.emitPluginFiles` | 4 | `GeneratorService.emitPlugin`, `OptionsService.resolveConfigurationPath`, `BootstrapService.readNxConfiguration`, `ProjectsService.listWorkspaceProjects` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:49` |
| `InstancesService.findProjectInstances` | 4 | `ConfigurationService.loadConformetryConfiguration`, `InstanceDiscoveryService.findGroupInstances`, `InstancesService.flatMap(…)`, `InstancesService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/instances/instances.service.ts:40` |
| `PathsService.resolveNewProjectPath` | 4 | `InstanceDiscoveryDirectoriesService.staticDirectoryPrefix`, `missingDirectoryError`, `PathsService.resolveTypeDirectoryPath`, `PatternsService.assertDirectoryAllowed` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:294` |
| `PluginService.resolveTemplateInputs` | 4 | `ConfigurationService.loadConformetryConfiguration`, `PluginService.map(…)`, `PluginService.map(…)`, `PluginService.buildTemplateHashCommand` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:235` |
| `anonymous` | 4 | `resolvePluginService`, `PluginService.inferTargets`, `filter(…)`, `map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/index.ts:43` |
| `ScopeService.resolveGroup` | 3 | `ScopeService.matchesProject`, `ScopeService.isProjectGroup`, `ScopeService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:58` |
| `GeneratorService.buildSchema` | 3 | `GeneratorService.stringify`, `GeneratorService.buildSchemaProperties`, `ConfigurationService.describeInputs` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:111` |
| `BootstrapService.bootstrap` | 3 | `BootstrapService.emitPluginFiles`, `BootstrapService.writePlugin`, `BootstrapService.linkPlugin` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:166` |
| `AdapterService.listDirectory` | 3 | `AdapterService.resolveTreePath`, `AdapterService.map(…)`, `AdapterService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/adapter/adapter.service.ts:35` |
| `PluginService.resolveGeneratorDefinition` | 3 | `ConfigurationService.loadConformetryConfiguration`, `PluginService.find(…)`, `PluginService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:175` |
| `PluginService.resolveOptions` | 3 | `OptionsService.readRegisteredConfigurationPath`, `PluginService.readNxConfiguration`, `OptionsService.resolvePluginOptions` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:204` |
| `ScopeService.matchesProject` | 2 | `ScopeService.isProjectGroup`, `ScopeService.every(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:40` |
| `ScopeService.resolveScopedDirectory` | 2 | `ScopeService.find(…)`, `ScopeService.findIndex(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/scope/scope.service.ts:91` |
| `GeneratorService.map(…)` | 2 | `GeneratorService.buildSchema`, `GeneratorService.resolveScopedProjectNames` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/generator.service.ts:224` |
| `OptionsService.readRegisteredConfigurationPath` | 2 | `OptionsService.isUnknownArray`, `OptionsService.readString` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:48` |
| `OptionsService.resolveConfigurationPath` | 2 | `ConfigurationService.requireConfigurationPath`, `OptionsService.readRegisteredConfigurationPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:87` |
| `OptionsService.resolvePluginOptions` | 2 | `ConfigurationService.requireConfigurationPath`, `OptionsService.readString` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/options/options.service.ts:129` |
| `ProjectsService.readIgnoredPaths` | 2 | `ProjectsService.filter(…)`, `ProjectsService.map(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:88` |
| `ProjectsService.readProjectScope` | 2 | `ProjectsService.isUnknownArray`, `ProjectsService.filter(…)` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:124` |
| `PatternsService.assertDirectoryAllowed` | 2 | `PatternsService.some(…)`, `InputError.constructor` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/modules/patterns/patterns.service.ts:31` |
| `PathsService.requireModulePath` | 2 | `PathsService.resolveModulePath`, `PathsService.resolveNestedModulePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:65` |
| `PathsService.requireParentPath` | 2 | `PathsService.resolveScope`, `PathsService.resolveParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:95` |
| `PathsService.resolveNamedUnitPath` | 2 | `PathsService.requireParentPath`, `PathsService.requireModulePath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:229` |
| `PathsService.resolveNestedModulePath` | 2 | `PathsService.resolveScope`, `PathsService.resolveParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:266` |
| `PathsService.resolveProjectParentPath` | 2 | `PathsService.resolveScope`, `PathsService.resolveModuleParentPath` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/paths/paths.service.ts:364` |
| `PluginService.assertEmittedPluginCurrent` | 2 | `GeneratorService.emitPlugin`, `ProjectsService.listWorkspaceProjects` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:82` |
| `PluginService.assertPluginInSync` | 2 | `PluginService.assertTemplatesExist`, `PluginService.assertEmittedPluginCurrent` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:116` |
| `PluginService.assertTemplatesExist` | 2 | `ConfigurationService.loadConformetryConfiguration`, `TemplateDiscoveryService.assertTemplatesExist` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:129` |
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
| `ProjectsService.map(…)` | 1 | `ProjectsService.readProjectScope` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/modules/projects/projects.service.ts:114` |
| `BootstrapService.linkPlugin` | 1 | `BootstrapService.leadsTo` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/generator/modules/bootstrap/bootstrap.service.ts:83` |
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
| `PluginService.buildTemplateHashCommand` | 1 | `PluginService.buildTemplateHashProgram` | `projects/ic-suite/conformetry/conformetry-nx/src/modules/plugin/plugin.service.ts:262` |
| `resolveGeneratorService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:32` |
| `resolveOptionsService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:39` |
| `resolvePluginService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:46` |
| `resolveProjectsService` | 1 | `resolvePluginContext` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:53` |
| `runBootstrapCli` | 1 | `bootstrapPlugin` | `projects/ic-suite/conformetry/conformetry-nx/src/plugin-context.utilities.ts:64` |

</details>
<!-- callidescope:end -->
