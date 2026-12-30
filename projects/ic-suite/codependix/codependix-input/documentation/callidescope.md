<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codependix/codependix-input`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 230 |
| Files | 66 |
| Calls traced | 228 |
| Call stacks | 56 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 18 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 7 |
| `maximumCallableBreadth` | 4 |

### Call stacks (depth)

**1. `TypescriptService.loadProject`** — depth ≥ 7 · exported

```text
🚀 TypescriptService.loadProject(…): Promise<Result> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:71]
   ↳ Runs what imports a project's files, decorators included, starting no application.
  └─> TypescriptLoaderService.loadProject(…): Promise<Result> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:371]
     ↳ Runs what loads a project, compiling files under its compiler options.
    └─> TypescriptLoaderService.startLoading(…): Promise<{ readonly hooks: ModuleHooks; readonly loading: LoadingProject; }> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:307]
       ↳ Reads a project's options, and has its files compiled under them.
      └─> TypescriptCompilerService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:133]
         ↳ The options of every configuration of a project; none of its own for one without any.
        └─> TypescriptProjectService.readConfigurations(project: TypescriptProject): TypescriptConfiguration[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:166]
           ↳ A project's configuration, or those it references where it names no file, as Nx writes it.
          └─> TypescriptProjectService.parseConfiguration(tsconfigPath: string): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:78]
             ↳ Reads one configuration, following the `extends` chain. The file name is passed so diagnostics point at the right file.
            └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:79]
```

**2. `ModuleClassesService.listModuleClasses`** — depth ≥ 7 · exported

```text
🚀 ModuleClassesService.listModuleClasses(…): Promise<Map<Type<unknown>, string>> [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-classes/module-classes.service.ts:40]
   ↳ Each module class a project exports, with its declaring file's path from the project's folder.
  └─> NestjsSourceService.listModuleFiles(project: ModuleSource): ModuleFile[] [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:174]
     ↳ The files declaring a project's modules, sorted, its root module's included.
    └─> TypescriptService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:84]
       ↳ The compiler options of a project's configurations, which say where its imports lead.
      └─> TypescriptCompilerService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:133]
         ↳ The options of every configuration of a project; none of its own for one without any.
        └─> TypescriptProjectService.readConfigurations(project: TypescriptProject): TypescriptConfiguration[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:166]
           ↳ A project's configuration, or those it references where it names no file, as Nx writes it.
          └─> TypescriptProjectService.parseConfiguration(tsconfigPath: string): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:78]
             ↳ Reads one configuration, following the `extends` chain. The file name is passed so diagnostics point at the right file.
            └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:79]
```

**3. `PythonService.discoverProjects`** — depth 7 · exported

```text
🚀 PythonService.discoverProjects(…): ProjectFolder[] [projects/ic-suite/codependix/codependix-input/src/modules/python/python.service.ts:46]
   ↳ Filters an already-read list of Nx projects down to the Python ones, and describes each one.
  └─> PythonProjectService.discoverProjects(…): ProjectFolder[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:67]
     ↳ Keeps the Python projects, in input order, and describes each one.
    └─> PythonProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:73]
      └─> PythonProjectService.holdsPython(project: PythonProject): boolean [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:43]
         ↳ Whether a project declares itself a Python one, or has Python files and no TypeScript.
        └─> PythonProjectService.listFiles(project: PythonProject, pattern: RegExp): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:55]
           ↳ A project's own files of one kind, absolute and sorted.
          └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:101]
             ↳ The files beneath a folder, absolute and sorted; none where it is missing.
            └─> ProjectFilesService.isEntered(folder: string, { excludedNames, nestedRoots }: ListFilesArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:58]
               ↳ Whether a folder is the project's own, and not one of those excluded.
```

<details>
<summary>53 more call stacks</summary>

**4. `ConfigurationService.resolveForProject`** — depth 6 · exported

```text
🚀 ConfigurationService.resolveForProject(args: ResolveForProjectArguments): ResolvedCodependixGraphOutput [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:394]
   ↳ Resolves one project's export configuration for one graph type.
  └─> ConfigurationService.isProjectIncluded(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:183]
     ↳ Whether a project gets graphs: named by `--projects` or `--tags`, else matched by `include`. `exclude` wins over both.
    └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:73]
       ↳ Whether `--projects` or `--tags` names a project.
      └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93]
         ↳ Whether a project's name or its root matches at least one glob.
        └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88]
           ↳ Whether a project's name matches at least one of a list of globs.
          └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
```

**5. `ConfigurationService.selectMode`** — depth 6 · exported

```text
🚀 ConfigurationService.selectMode(options: MeasureCommandOptions): RunModeSelection [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:440]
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

**6. `TypescriptLoaderService.loadProject`** — depth ≥ 6 · exported

```text
🚀 TypescriptLoaderService.loadProject(…): Promise<Result> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:371]
   ↳ Runs what loads a project, compiling files under its compiler options.
  └─> TypescriptLoaderService.startLoading(…): Promise<{ readonly hooks: ModuleHooks; readonly loading: LoadingProject; }> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:307]
     ↳ Reads a project's options, and has its files compiled under them.
    └─> TypescriptCompilerService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:133]
       ↳ The options of every configuration of a project; none of its own for one without any.
      └─> TypescriptProjectService.readConfigurations(project: TypescriptProject): TypescriptConfiguration[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:166]
         ↳ A project's configuration, or those it references where it names no file, as Nx writes it.
        └─> TypescriptProjectService.parseConfiguration(tsconfigPath: string): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:78]
           ↳ Reads one configuration, following the `extends` chain. The file name is passed so diagnostics point at the right file.
          └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:79]
```

**7. `TypescriptService.buildGraph`** — depth ≥ 6 · exported

```text
🚀 TypescriptService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:44]
   ↳ Builds a project's internal file-level import Graph from its program.
  └─> TypescriptImportGraphService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:103]
     ↳ Builds a project's internal file-level import Graph from its programs.
    └─> TypescriptImportGraphService.resolveOwnedFiles(projectProgram: TypescriptProjectProgram): Map<string, TypescriptProgram> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:85]
       ↳ The real, absolute path of every file a project owns, with its program.
      └─> TypescriptImportGraphService.flatMap(…)(…): [string, TypescriptProgram][] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:89]
        └─> TypescriptImportGraphService.map(…)(fileName: string): [string, TypescriptProgram] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:92]
          └─> TypescriptProjectService.toRealPath(filePath: string): string [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:196]
             ↳ Resolves a path through symlinks, which is how pnpm workspaces link.
```

**8. `NestjsSourceService.isNestjsProject`** — depth 6 · exported

```text
🚀 NestjsSourceService.isNestjsProject(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:158]
   ↳ Whether a project is a NestJS one, by its tag or by what it contains.
  └─> NestjsSourceService.holdsNestjs(project: ProjectFolder, workingDirectory: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:61]
     ↳ Whether a project is one by its own manifest, or by an import of NestJS that a manifest above or its development…
    └─> NestjsSourceService.readListing(folder: string): NestjsListing [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:117]
       ↳ How a folder's manifest lists NestJS.
      └─> NestjsSourceService.some(…)(names: Record<string, unknown>): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:125]
        └─> isListed(names: object): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:52]
           ↳ Whether a manifest's dependencies list NestJS.
          └─> some(…)(name: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:53]
```

**9. `NestjsSourceService.listModuleFiles`** — depth ≥ 6 · exported

```text
🚀 NestjsSourceService.listModuleFiles(project: ModuleSource): ModuleFile[] [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:174]
   ↳ The files declaring a project's modules, sorted, its root module's included.
  └─> TypescriptService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:84]
     ↳ The compiler options of a project's configurations, which say where its imports lead.
    └─> TypescriptCompilerService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:133]
       ↳ The options of every configuration of a project; none of its own for one without any.
      └─> TypescriptProjectService.readConfigurations(project: TypescriptProject): TypescriptConfiguration[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:166]
         ↳ A project's configuration, or those it references where it names no file, as Nx writes it.
        └─> TypescriptProjectService.parseConfiguration(tsconfigPath: string): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:78]
           ↳ Reads one configuration, following the `extends` chain. The file name is passed so diagnostics point at the right file.
          └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:79]
```

**10. `PythonProjectService.discoverProjects`** — depth 6 · exported

```text
🚀 PythonProjectService.discoverProjects(…): ProjectFolder[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:67]
   ↳ Keeps the Python projects, in input order, and describes each one.
  └─> PythonProjectService.filter(…)(project: TaggedProject): boolean [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:73]
    └─> PythonProjectService.holdsPython(project: PythonProject): boolean [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:43]
       ↳ Whether a project declares itself a Python one, or has Python files and no TypeScript.
      └─> PythonProjectService.listFiles(project: PythonProject, pattern: RegExp): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:55]
         ↳ A project's own files of one kind, absolute and sorted.
        └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:101]
           ↳ The files beneath a folder, absolute and sorted; none where it is missing.
          └─> ProjectFilesService.isEntered(folder: string, { excludedNames, nestedRoots }: ListFilesArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:58]
             ↳ Whether a folder is the project's own, and not one of those excluded.
```

**11. `PythonService.buildGraph`** — depth ≥ 6 · exported

```text
🚀 PythonService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-input/src/modules/python/python.service.ts:38]
   ↳ Builds a Python project's internal file-level import Graph.
  └─> PythonImportGraphService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:88]
     ↳ Builds a Python project's internal file-level import Graph.
    └─> PythonProjectService.listSourceFileNames(project: PythonProject): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:85]
       ↳ Lists a project's own source files, absolute and sorted.
      └─> PythonProjectService.listFiles(project: PythonProject, pattern: RegExp): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:55]
         ↳ A project's own files of one kind, absolute and sorted.
        └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:101]
           ↳ The files beneath a folder, absolute and sorted; none where it is missing.
          └─> ProjectFilesService.isEntered(folder: string, { excludedNames, nestedRoots }: ListFilesArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:58]
             ↳ Whether a folder is the project's own, and not one of those excluded.
```

**12. `ConfigurationService.isProjectIncluded`** — depth 5 · exported

```text
🚀 ConfigurationService.isProjectIncluded(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:183]
   ↳ Whether a project gets graphs: named by `--projects` or `--tags`, else matched by `include`. `exclude` wins over both.
  └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:73]
     ↳ Whether `--projects` or `--tags` names a project.
    └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93]
       ↳ Whether a project's name or its root matches at least one glob.
      └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88]
         ↳ Whether a project's name matches at least one of a list of globs.
        └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
```

**13. `ConfigurationService.isProjectSelected`** — depth 5 · exported

```text
🚀 ConfigurationService.isProjectSelected(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:196]
   ↳ Whether a project is in the command line's selection.
  └─> ConfigurationService.isProjectNamedOnCommandLine(args: ProjectSelectionArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:73]
     ↳ Whether `--projects` or `--tags` names a project.
    └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93]
       ↳ Whether a project's name or its root matches at least one glob.
      └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88]
         ↳ Whether a project's name matches at least one of a list of globs.
        └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
```

**14. `ConfigurationService.loadConfiguration`** — depth ≥ 5 · exported

```text
🚀 ConfigurationService.loadConfiguration(args: LoadConfigurationArguments): Promise<ResolvedCodependixConfiguration> [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252]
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

**15. `TypescriptImportGraphService.buildGraph`** — depth ≥ 5 · exported

```text
🚀 TypescriptImportGraphService.buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:103]
   ↳ Builds a project's internal file-level import Graph from its programs.
  └─> TypescriptImportGraphService.resolveOwnedFiles(projectProgram: TypescriptProjectProgram): Map<string, TypescriptProgram> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:85]
     ↳ The real, absolute path of every file a project owns, with its program.
    └─> TypescriptImportGraphService.flatMap(…)(…): [string, TypescriptProgram][] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:89]
      └─> TypescriptImportGraphService.map(…)(fileName: string): [string, TypescriptProgram] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:92]
        └─> TypescriptProjectService.toRealPath(filePath: string): string [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:196]
           ↳ Resolves a path through symlinks, which is how pnpm workspaces link.
```

**16. `TypescriptService.buildProgram`** — depth ≥ 5 · exported

```text
🚀 TypescriptService.buildProgram(project: TypescriptProject): TypescriptProjectProgram [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:49]
   ↳ Builds one project's program, keeping the host and options alongside it.
  └─> TypescriptProjectService.buildProgram(project: TypescriptProject): TypescriptProjectProgram [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:98]
     ↳ Builds a program for each of a project's configurations, reading neither imports, which are resolved without it, nor…
    └─> TypescriptProjectService.map(…)(…): { host: ts.CompilerHost; options: ts.CompilerOptions; program: ts.Program; } [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:102]
      └─> TypescriptProjectService.filter(…)(fileName: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:113]
        └─> TypescriptProjectService.isBeneath(fileName: string, folders: readonly string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:35]
           ↳ Whether a file is beneath any of a list of folders.
```

**17. `TypescriptService.readOptions`** — depth ≥ 5 · exported

```text
🚀 TypescriptService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:84]
   ↳ The compiler options of a project's configurations, which say where its imports lead.
  └─> TypescriptCompilerService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:133]
     ↳ The options of every configuration of a project; none of its own for one without any.
    └─> TypescriptProjectService.readConfigurations(project: TypescriptProject): TypescriptConfiguration[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:166]
       ↳ A project's configuration, or those it references where it names no file, as Nx writes it.
      └─> TypescriptProjectService.parseConfiguration(tsconfigPath: string): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:78]
         ↳ Reads one configuration, following the `extends` chain. The file name is passed so diagnostics point at the right file.
        └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:79]
```

**18. `ModuleDeclarationsService.findModules`** — depth 5 · exported

```text
🚀 ModuleDeclarationsService.findModules(fileName: string, options: ProjectOptions): string[] [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-declarations/module-declarations.service.ts:273]
   ↳ The names of a file's module classes; `default` for a nameless one.
  └─> ModuleDeclarationsService.leadsToModule(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-declarations/module-declarations.service.ts:82]
     ↳ Whether a name a file uses is `@Module`, or calls it.
    └─> ModuleDeclarationsService.readFile(fileName: string): DeclaringFile [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-declarations/module-declarations.service.ts:198]
       ↳ Reads a file, and where the names in it come from.
      └─> ModuleDeclarationsService.readBindings(statement: ts.Statement, sourceFile: ts.SourceFile): [string, ImportedName][] [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-declarations/module-declarations.service.ts:167]
         ↳ Reads one statement's names, if it imports any or hands them on.
        └─> ModuleDeclarationsService.readRequires(…): [string, ImportedName][] [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-declarations/module-declarations.service.ts:243]
           ↳ The names a statement takes from what it requires.
```

**19. `PythonImportGraphService.buildGraph`** — depth ≥ 5 · exported

```text
🚀 PythonImportGraphService.buildGraph(project: PythonProject): PythonImportGraph [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:88]
   ↳ Builds a Python project's internal file-level import Graph.
  └─> PythonProjectService.listSourceFileNames(project: PythonProject): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:85]
     ↳ Lists a project's own source files, absolute and sorted.
    └─> PythonProjectService.listFiles(project: PythonProject, pattern: RegExp): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:55]
       ↳ A project's own files of one kind, absolute and sorted.
      └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:101]
         ↳ The files beneath a folder, absolute and sorted; none where it is missing.
        └─> ProjectFilesService.isEntered(folder: string, { excludedNames, nestedRoots }: ListFilesArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:58]
           ↳ Whether a folder is the project's own, and not one of those excluded.
```

**20. `TypescriptImportGraphService.findTargets`** — depth 5 · orphan-root

```text
🚀 TypescriptImportGraphService.findTargets(sourceFileName: string): (string | undefined)[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:108]
  └─> TypescriptImportGraphService.findTargets(…): (string | undefined)[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:38]
     ↳ Every file one source file's import declarations lead to.
    └─> TypescriptImportGraphService.flatMap(…)(this: undefined, statement: ts.Statement): (string | undefined)[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:48]
      └─> TypescriptImportGraphService.resolveImportTarget(…): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:65]
         ↳ Resolves an import specifier to a real, absolute file path.
        └─> TypescriptProjectService.toRealPath(filePath: string): string [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:196]
           ↳ Resolves a path through symlinks, which is how pnpm workspaces link.
```

**21. `TypescriptLoaderService.load`** — depth ≥ 5 · orphan-root

```text
🚀 TypescriptLoaderService.load(…): nodeModule.LoadFnOutput [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:252]
  └─> TypescriptLoaderService.loadSource(…): nodeModule.LoadFnOutput [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:184]
     ↳ Compiles one file into what the importing side takes.
    └─> TypescriptLoaderService.compileModule(fileName: string, options: ProjectOptions): string [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:79]
       ↳ Compiles one ES module: as a program at once where importing it again would run code twice.
      └─> TypescriptCompilerService.compileProgram(fileNames: readonly string[], options: ProjectOptions): Map<string, string> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:83]
         ↳ Compiles ES modules, and those they lead to, as `tsc` does: it drops type-only imports, which one file alone cannot…
        └─> TypescriptCompilerService.isCompiled(fileName: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:111]
           ↳ Whether Node cannot run a file: TypeScript, or JavaScript with decorators.
```

**22. `PythonImportGraphService.findTargets`** — depth 5 · orphan-root

```text
🚀 PythonImportGraphService.findTargets(sourceFileName: string): (string | undefined)[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:93]
  └─> PythonImportParserService.parseImportSpecifiers(source: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:150]
     ↳ Parses every module-level import statement in a Python source file.
    └─> PythonImportParserService.parseStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:118]
       ↳ Parses one joined statement into the module(s) it names.
      └─> PythonImportParserService.parseImportStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:97]
         ↳ Parses a joined `import <specifiers>` statement.
        └─> PythonImportParserService.map(…)(modulePath: string): { level: number; modulePath: string; } [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:114]
```

**23. `ConfigurationService.isProjectExcluded`** — depth 4 · exported

```text
🚀 ConfigurationService.isProjectExcluded(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:171]
   ↳ Whether `exclude` names a project, which no level but `nxProjects` then reads.
  └─> ConfigurationService.matchesAnyName(projectName: string, projectRoot: string | undefined, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93]
     ↳ Whether a project's name or its root matches at least one glob.
    └─> ConfigurationService.matchesAnyGlob(projectName: string, globs: string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88]
       ↳ Whether a project's name matches at least one of a list of globs.
      └─> ConfigurationService.some(…)(glob: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:89]
```

**24. `ConfigurationService.resolveConfiguration`** — depth 4 · exported

```text
🚀 ConfigurationService.resolveConfiguration(…): ResolvedCodependixConfiguration [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:370]
   ↳ Fills in every field a configuration file may omit.
  └─> ConfigurationService.resolveSelection(…): ResolvedCodependixSelection [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:145]
     ↳ Splits `--projects` and `--tags` into lists, and reads `--no-dependencies` as building over the selection alone.
    └─> ConfigurationService.splitSelectionArgument(argument: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:156]
       ↳ Splits one comma-separated argument, trimming and dropping blanks.
      └─> ConfigurationService.filter(…)(entry: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:160]
```

**25. `TypescriptProjectService.buildProgram`** — depth ≥ 4 · exported

```text
🚀 TypescriptProjectService.buildProgram(project: TypescriptProject): TypescriptProjectProgram [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:98]
   ↳ Builds a program for each of a project's configurations, reading neither imports, which are resolved without it, nor…
  └─> TypescriptProjectService.map(…)(…): { host: ts.CompilerHost; options: ts.CompilerOptions; program: ts.Program; } [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:102]
    └─> TypescriptProjectService.filter(…)(fileName: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:113]
      └─> TypescriptProjectService.isBeneath(fileName: string, folders: readonly string[]): boolean [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:35]
         ↳ Whether a file is beneath any of a list of folders.
```

**26. `TypescriptCompilerService.readOptions`** — depth ≥ 4 · exported

```text
🚀 TypescriptCompilerService.readOptions(project: TypescriptProject): ProjectOptions [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:133]
   ↳ The options of every configuration of a project; none of its own for one without any.
  └─> TypescriptProjectService.readConfigurations(project: TypescriptProject): TypescriptConfiguration[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:166]
     ↳ A project's configuration, or those it references where it names no file, as Nx writes it.
    └─> TypescriptProjectService.parseConfiguration(tsconfigPath: string): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:78]
       ↳ Reads one configuration, following the `extends` chain. The file name is passed so diagnostics point at the right file.
      └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:79]
```

**27. `TypescriptService.discoverProjects`** — depth 4 · exported

```text
🚀 TypescriptService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:57]
   ↳ Filters an already-read list of Nx projects down to the ones carrying a tsconfig at `projectTsconfigPath` under their…
  └─> TypescriptProjectService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:151]
     ↳ Keeps Nx projects with a tsconfig at `projectTsconfigPath` under their root, in input order, which callers sort by name.
    └─> TypescriptProjectService.map(…)(project: ProjectFolder): TypescriptProject [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:159]
      └─> TypescriptProjectService.describeProject(…): TypescriptProject [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:135]
         ↳ Describes a project, given the path of its tsconfig under its folder.
```

**28. `PythonImportParserService.parseImportSpecifiers`** — depth 4 · exported

```text
🚀 PythonImportParserService.parseImportSpecifiers(source: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:150]
   ↳ Parses every module-level import statement in a Python source file.
  └─> PythonImportParserService.parseStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:118]
     ↳ Parses one joined statement into the module(s) it names.
    └─> PythonImportParserService.parseImportStatement(statement: string): PythonImportSpecifier[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:97]
       ↳ Parses a joined `import <specifiers>` statement.
      └─> PythonImportParserService.map(…)(modulePath: string): { level: number; modulePath: string; } [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:114]
```

**29. `PythonProjectService.listSourceFileNames`** — depth 4 · exported

```text
🚀 PythonProjectService.listSourceFileNames(project: PythonProject): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:85]
   ↳ Lists a project's own source files, absolute and sorted.
  └─> PythonProjectService.listFiles(project: PythonProject, pattern: RegExp): string[] [projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:55]
     ↳ A project's own files of one kind, absolute and sorted.
    └─> ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:101]
       ↳ The files beneath a folder, absolute and sorted; none where it is missing.
      └─> ProjectFilesService.isEntered(folder: string, { excludedNames, nestedRoots }: ListFilesArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:58]
         ↳ Whether a folder is the project's own, and not one of those excluded.
```

**30. `InertFactoriesService.anonymous`** — depth ≥ 4 · orphan-root

```text
🚀 InertFactoriesService.anonymous(...args: unknown[]): unknown [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:112]
  └─> InertFactoriesService.hold({ waiting }: InertImport): Promise<unknown> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:47]
     ↳ Holds a start forever, so no code after it runs. An import awaiting it at its top level goes on with a stand-in.
    └─> InertFactoriesService.anonymous(resolve: (value: unknown) => void): void [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:48]
      └─> InertFactoriesService.setTimeout(…)(): void [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:50]
```

**31. `TypescriptLoaderService.resolve`** — depth ≥ 4 · orphan-root

```text
🚀 TypescriptLoaderService.resolve(…): nodeModule.ResolveFnOutput [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:262]
  └─> TypescriptLoaderService.resolveImport(…): nodeModule.ResolveFnOutput [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:282]
     ↳ Where an import leads: the project's own TypeScript, what Node finds, or the project's JavaScript, whose extension may…
    └─> TypescriptLoaderService.findOwn({ importerUrl, options, specifier, }: ImportedSpecifier): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:98]
       ↳ The project's own file an import leads to, if any.
      └─> TypescriptLoaderService.readFileName(url: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:239]
         ↳ The local file a URL names, if it names one.
```

**32. `ConfigurationService.listProjectOutputPaths`** — depth 3 · exported

```text
🚀 ConfigurationService.listProjectOutputPaths(projectConfiguration: CodependixProjectConfiguration): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:204]
   ↳ The files a project's configuration has a `write` touch, project-relative.
  └─> ConfigurationService.flatMap(…)(…): (string | undefined)[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:207]
    └─> ConfigurationService.resolveGraphOutput(output: CodependixGraphOutput | undefined): ResolvedCodependixGraphOutput [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:121]
       ↳ Applies defaults to one graph type's export configuration.
```

**33. `ConfigurationService.listSelectionProbes`** — depth 3 · exported

```text
🚀 ConfigurationService.listSelectionProbes(configuration: ResolvedCodependixConfiguration): SelectionProbe[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:222]
   ↳ Each `--projects` and `--tags` entry to be matched alone, projects first.
  └─> ConfigurationService.map(…)(entry: string): SelectionProbe [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:242]
    └─> ConfigurationService.probe(kind: "projects" | "tags", entry: string): SelectionProbe [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:225]
```

**34. `ConfigurationService.loadProjectConfiguration`** — depth ≥ 3 · exported

```text
🚀 ConfigurationService.loadProjectConfiguration(…): Promise<CodependixProjectConfiguration | undefined> [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:268]
   ↳ Loads one project's own configuration file, or `undefined`.
  └─> ConfigurationLoaderService.loadConfigurationModule(args: { configurationPath: string; extension: string; }): Promise<unknown> [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:55]
     ↳ Loads a configuration module, choosing the reader by extension.
    └─> ConfigurationLoaderService.readDefaultExport(importedModule: unknown): unknown [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:40]
       ↳ Reads what a configuration module exported, through either interop shape.
```

**35. `ConfigurationService.parseCommaDelimitedOption`** — depth 3 · exported

```text
🚀 ConfigurationService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:300]
   ↳ Parses a comma-separated list, dropping blanks. Forwarded here, since `ConfigurationService` is the one public service.
  └─> InputService.parseCommaDelimitedOption(value: string | undefined): string[] [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:27]
     ↳ Parses a comma-separated list, dropping blank entries.
    └─> InputService.map(…)(entry: string): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:32]
```

**36. `ConfigurationService.parsePathOption`** — depth 3 · exported

```text
🚀 ConfigurationService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:315]
   ↳ Parses a path option that falls back to the working directory.
  └─> InputService.parsePathOption(value: string | undefined): string [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:53]
     ↳ Parses a path option, defaulting to the working directory.
    └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
       ↳ Trims an optional string option, treating blank as absent.
```

**37. `ProjectFilesService.buildImportGraph`** — depth ≥ 3 · exported

```text
🚀 ProjectFilesService.buildImportGraph(args: BuildImportGraphArguments): FileImportGraph [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:79]
   ↳ The imports between a project's own files, each once, told from its folder.
  └─> ProjectFilesService.findEdges(…): TypescriptImportGraphEdge[] [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:29]
     ↳ The imports between a project's own files, each once and sorted.
    └─> ProjectFilesService.toProjectPath(project: ProjectFolder, fileName: string): string [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:69]
       ↳ A file as told from its project's folder, with forward slashes.
```

**38. `TypescriptProjectService.discoverProjects`** — depth 3 · exported

```text
🚀 TypescriptProjectService.discoverProjects(projects: ProjectFolder[], projectTsconfigPath: string): TypescriptProject[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:151]
   ↳ Keeps Nx projects with a tsconfig at `projectTsconfigPath` under their root, in input order, which callers sort by name.
  └─> TypescriptProjectService.map(…)(project: ProjectFolder): TypescriptProject [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:159]
    └─> TypescriptProjectService.describeProject(…): TypescriptProject [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:135]
       ↳ Describes a project, given the path of its tsconfig under its folder.
```

**39. `TypescriptProjectService.readConfigurations`** — depth ≥ 3 · exported

```text
🚀 TypescriptProjectService.readConfigurations(project: TypescriptProject): TypescriptConfiguration[] [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:166]
   ↳ A project's configuration, or those it references where it names no file, as Nx writes it.
  └─> TypescriptProjectService.parseConfiguration(tsconfigPath: string): ts.ParsedCommandLine [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:78]
     ↳ Reads one configuration, following the `extends` chain. The file name is passed so diagnostics point at the right file.
    └─> TypescriptProjectService.readJsonConfigFile(…)(fileName: string): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:79]
```

**40. `InertFactoriesService.run`** — depth ≥ 3 · exported

```text
🚀 InertFactoriesService.run<Result>(current: InertImport, action: () => Promise<Result>): Promise<Result> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:123]
   ↳ Runs what imports a project's files, with every factory inert for all it starts.
  └─> InertFactoriesService.on(…)(reason: unknown): void [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:129]
    └─> InertFactoriesService.reportRejection(reason: unknown): void [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:57]
       ↳ Tells the import a rejection belongs to of it. Any other ends the process, as without this.
```

**41. `ModuleClassesService.loadRootModule`** — depth ≥ 3 · exported

```text
🚀 ModuleClassesService.loadRootModule(…): Promise<Type<unknown>> [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-classes/module-classes.service.ts:77]
   ↳ The class a project's root module file exports by the configured name.
  └─> ModuleClassesService.importClasses(fileName: string, importFile: ImportFile): Promise<Map<string, Type<unknown>>> [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-classes/module-classes.service.ts:25]
     ↳ The classes a file exports, by name.
    └─> ModuleClassesService.filter(…)(entry: [string, unknown]): entry is [string, Type<unknown>] [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-classes/module-classes.service.ts:31]
```

**42. `ConfigurationService.parseFlagOption`** — depth 2 · exported

```text
🚀 ConfigurationService.parseFlagOption(value: boolean | undefined): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:305]
   ↳ Parses a valueless boolean flag, which is present or it is not.
  └─> InputService.parseFlagOption(value: boolean | undefined): boolean [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:39]
     ↳ Parses a valueless boolean flag: present means true.
```

**43. `ConfigurationService.parseOptionalOption`** — depth 2 · exported

```text
🚀 ConfigurationService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310]
   ↳ Trims an optional string option, treating blank as absent.
  └─> InputService.parseOptionalOption(value: string | undefined): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:44]
     ↳ Trims an optional string option, treating blank as absent.
```

**44. `ConfigurationService.requireConfigurationPath`** — depth ≥ 2 · exported

```text
🚀 ConfigurationService.requireConfigurationPath(configurationPath: string | undefined, surface: string): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:322]
   ↳ Returns the main configuration path, refusing a missing or blank one. `surface` names its source in the refusal.
  └─> ConfigurationPathRequiredError.constructor(surface: string): ConfigurationPathRequiredError [projects/ic-suite/codependix/codependix-interface/src/modules/codependix-interface/codependix-interface.constants.ts:52]
```

**45. `ConfigurationService.requireProjectConfigurationPath`** — depth ≥ 2 · exported

```text
🚀 ConfigurationService.requireProjectConfigurationPath(projectConfigurationPath: string | undefined, surface: string): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:336]
   ↳ Returns the per-project configuration path, refusing a missing or blank one. `surface` names its source in the refusal.
  └─> ProjectConfigurationPathRequiredError.constructor(surface: string): ProjectConfigurationPathRequiredError [projects/ic-suite/codependix/codependix-interface/src/modules/codependix-interface/codependix-interface.constants.ts:78]
```

**46. `ConfigurationService.requireProjectTsconfigPath`** — depth ≥ 2 · exported

```text
🚀 ConfigurationService.requireProjectTsconfigPath(projectTsconfigPath: string | undefined, surface: string): string [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:353]
   ↳ Returns the per-project TypeScript configuration path, refusing a missing or blank one. `surface` names its source in…
  └─> ProjectTsconfigPathRequiredError.constructor(surface: string): ProjectTsconfigPathRequiredError [projects/ic-suite/codependix/codependix-interface/src/modules/codependix-interface/codependix-interface.constants.ts:93]
```

**47. `ConfigurationService.resolveForWorkspace`** — depth 2 · exported

```text
🚀 ConfigurationService.resolveForWorkspace(…): ResolvedCodependixGraphOutput [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:427]
   ↳ Resolves the Workspace Graph's export for one graph type. `include` and `exclude` never apply to it.
  └─> ConfigurationService.resolveGraphOutput(output: CodependixGraphOutput | undefined): ResolvedCodependixGraphOutput [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:121]
     ↳ Applies defaults to one graph type's export configuration.
```

**48. `ConfigurationService.touchesFiles`** — depth 2 · exported

```text
🚀 ConfigurationService.touchesFiles(mode: RunMode): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:445]
   ↳ Whether a run reads or rewrites the files its exports live in.
  └─> FlagResolutionService.touchesFiles(mode: RunMode): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:129]
     ↳ Whether a run reads or rewrites its exports. `--check boundaries` alone touches no file, so it is safe on a branch.
```

**49. `ProjectFilesService.listFiles`** — depth 2 · exported

```text
🚀 ProjectFilesService.listFiles(args: ListFilesArguments): string[] [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:101]
   ↳ The files beneath a folder, absolute and sorted; none where it is missing.
  └─> ProjectFilesService.isEntered(folder: string, { excludedNames, nestedRoots }: ListFilesArguments): boolean [projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:58]
     ↳ Whether a folder is the project's own, and not one of those excluded.
```

**50. `InertFactoriesService.prepare`** — depth ≥ 2 · exported

```text
🚀 InertFactoriesService.prepare(folder: string): Promise<void> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:73]
   ↳ Makes the factories a folder's code finds inert before any runs: several Node.js versions run no hook for what…
  └─> InertFactoriesService.replace(specifier: string, fileName: string): void [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:91]
     ↳ Makes the factory of a package inert during an import, given the file an import of it leads to.
```

**51. `TypescriptCompilerService.compile`** — depth 2 · exported

```text
🚀 TypescriptCompilerService.compile(fileName: string, projectOptions: ProjectOptions): string [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:64]
   ↳ Compiles one file into the kind of module its package says it is.
  └─> TypescriptCompilerService.isModule(fileName: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:121]
     ↳ Whether a file is an ES module, by its extension or by its package, as Node tells.
```

**52. `TypescriptCompilerService.compileProgram`** — depth 2 · exported

```text
🚀 TypescriptCompilerService.compileProgram(fileNames: readonly string[], options: ProjectOptions): Map<string, string> [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:83]
   ↳ Compiles ES modules, and those they lead to, as `tsc` does: it drops type-only imports, which one file alone cannot…
  └─> TypescriptCompilerService.isCompiled(fileName: string): boolean [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:111]
     ↳ Whether Node cannot run a file: TypeScript, or JavaScript with decorators.
```

**53. `TypescriptService.resolveImport`** — depth 2 · exported

```text
🚀 TypescriptService.resolveImport(…): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:89]
   ↳ The workspace's own file an import leads to, under a project's options.
  └─> TypescriptCompilerService.resolve(…): string | undefined [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:159]
     ↳ The project's own file an import leads to, unless Node finds what it needs itself.
```

**54. `NestjsSourceService.explainMissingModules`** — depth 2 · exported

```text
🚀 NestjsSourceService.explainMissingModules(project: ModuleSource): string [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:149]
   ↳ Why a project has no module, as a log line says it.
  └─> NestjsSourceService.readSourceFolder({ absoluteRoot, sourceFolder, }: ModuleSource): string [projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:132]
     ↳ The folder a project's modules are read from.
```

**55. `refine(…)`** — depth 2 · orphan-root

```text
🚀 refine(…)(…): boolean [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.constants.ts:29]
  └─> some(…)(value: string[] | undefined): value is string[] [projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.constants.ts:29]
```

**56. `TypescriptLoaderService.reportExit`** — depth 2 · orphan-root

```text
🚀 TypescriptLoaderService.reportExit(): void [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:378]
  └─> describeExit(…): string [projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.constants.ts:24]
     ↳ What the process says when it ends while loading a project.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `FlagResolutionService.readCheckNames` | 4 | `FlagResolutionService.filter(…)`, `FlagResolutionService.map(…)`, `FlagResolutionService.describeAcceptedCheckNames`, `FlagResolutionService.validateCheckNames` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:47` |
| `ConfigurationService.isProjectIncluded` | 4 | `ConfigurationService.hasCommandLineSelection`, `ConfigurationService.isProjectNamedOnCommandLine`, `ConfigurationService.matchesAnyName`, `ConfigurationService.isProjectExcluded` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:183` |
| `ProjectFilesService.buildImportGraph` | 4 | `ProjectFilesService.findEdges`, `ProjectFilesService.toSorted(…)`, `ProjectFilesService.map(…)`, `ProjectFilesService.filter(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:79` |

<details>
<summary>122 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `TypescriptLoaderService.importFile` | 4 | `TypescriptLoaderService.importOnce`, `TypescriptLoaderService.toUrl`, `TypescriptLoaderService.isLinkFailure`, `TypescriptCompilerService.compileProgram` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:114` |
| `TypescriptLoaderService.loadSource` | 4 | `TypescriptCompilerService.isModule`, `TypescriptLoaderService.wrapCommonjs`, `TypescriptLoaderService.compileModule`, `TypescriptCompilerService.compile` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:184` |
| `TypescriptLoaderService.load` | 4 | `TypescriptLoaderService.readFileName`, `TypescriptLoaderService.markStart`, `TypescriptCompilerService.isCompiled`, `TypescriptLoaderService.loadSource` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:252` |
| `TypescriptLoaderService.resolve` | 4 | `TypescriptLoaderService.resolveImport(…)`, `TypescriptLoaderService.resolveImport`, `TypescriptLoaderService.readFileName`, `InertFactoriesService.replace` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:262` |
| `TypescriptLoaderService.startLoading` | 4 | `TypescriptCompilerService.readOptions`, `InertFactoriesService.prepare`, `TypescriptLoaderService.set(…)`, `TypescriptLoaderService.registerHooks` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:307` |
| `TypescriptLoaderService.loadProject` | 4 | `TypescriptLoaderService.startLoading`, `TypescriptLoaderService.run(…)`, `InertFactoriesService.run`, `ProjectLoadError.constructor` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:371` |
| `ModuleDeclarationsService.follow` | 4 | `ModuleDeclarationsService.map(…)`, `ModuleDeclarationsService.map(…)`, `ModuleDeclarationsService.listCalls`, `TypescriptService.resolveImport` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-declarations/module-declarations.service.ts:35` |
| `NestjsSourceService.listModuleFiles` | 4 | `NestjsSourceService.listSources`, `NestjsSourceService.readSourceFolder`, `TypescriptService.readOptions`, `ModuleDeclarationsService.findModules` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:174` |
| `ConfigurationService.loadConfiguration` | 3 | `ConfigurationLoaderService.readAuthoredConfiguration`, `OverrideResolutionService.applyOverrides`, `ConfigurationService.resolveConfiguration` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:252` |
| `ConfigurationService.loadProjectConfiguration` | 3 | `ConfigurationLoaderService.resolveProjectConfigurationFile`, `UnknownConfigurationFileTypeError.constructor`, `ConfigurationLoaderService.loadConfigurationModule` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:268` |
| `TypescriptProjectService.map(…)` | 3 | `TypescriptProjectConfigurationError.constructor`, `TypescriptProjectService.map(…)`, `TypescriptProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:102` |
| `TypescriptProjectService.readConfigurations` | 3 | `TypescriptProjectService.parseConfiguration`, `TypescriptProjectService.listReferences`, `TypescriptProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:166` |
| `TypescriptImportGraphService.buildGraph` | 3 | `TypescriptImportGraphService.resolveOwnedFiles`, `ProjectFilesService.buildImportGraph`, `TypescriptImportGraphService.filter(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:103` |
| `TypescriptCompilerService.compileProgram` | 3 | `TypescriptCompilerService.isCompiled`, `TypescriptCompilerService.isModule`, `TypescriptCompilerService.emit(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:83` |
| `TypescriptLoaderService.resolveImport` | 3 | `TypescriptLoaderService.findOwn`, `TypescriptLoaderService.toUrl`, `TypescriptLoaderService.readFileName` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:282` |
| `ModuleDeclarationsService.leadsToModule` | 3 | `ModuleDeclarationsService.readFile`, `ModuleDeclarationsService.isNestjsModule`, `ModuleDeclarationsService.follow` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-declarations/module-declarations.service.ts:82` |
| `ModuleDeclarationsService.findModules` | 3 | `ModuleDeclarationsService.readFile`, `ModuleDeclarationsService.listDecorators`, `ModuleDeclarationsService.leadsToModule` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-declarations/module-declarations.service.ts:273` |
| `NestjsSourceService.readListing` | 3 | `NestjsSourceService.readConfigFile(…)`, `NestjsSourceService.some(…)`, `isListed` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:117` |
| `PythonImportParserService.parseImportStatement` | 3 | `PythonImportParserService.map(…)`, `PythonImportParserService.filter(…)`, `PythonImportParserService.map(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:97` |
| `PythonImportParserService.parseImportSpecifiers` | 3 | `PythonImportParserService.isTopLevelImportStart`, `PythonImportParserService.collectStatement`, `PythonImportParserService.parseStatement` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:150` |
| `OverrideResolutionService.resolveOverride` | 2 | `InputError.constructor`, `buildUndeclaredOverrideMessage` | `projects/ic-suite/codependix/codependix-input/src/modules/override-resolution/override-resolution.service.ts:30` |
| `ConfigurationLoaderService.parseConfigurationFile` | 2 | `UnknownConfigurationFileTypeError.constructor`, `ConfigurationLoaderService.loadConfigurationModule` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:74` |
| `ConfigurationLoaderService.readAuthoredConfiguration` | 2 | `ConfigurationLoaderService.parseConfigurationFile`, `ConfigurationLoaderService.resolveConfigurationPath` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:94` |
| `FlagResolutionService.selectMode` | 2 | `FlagResolutionService.readCheckNames`, `FlagResolutionService.emptyMode` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:95` |
| `ConfigurationService.isProjectNamedOnCommandLine` | 2 | `ConfigurationService.matchesAnyName`, `ConfigurationService.some(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:73` |
| `ConfigurationService.splitSelectionArgument` | 2 | `ConfigurationService.filter(…)`, `ConfigurationService.map(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:156` |
| `ConfigurationService.isProjectSelected` | 2 | `ConfigurationService.hasCommandLineSelection`, `ConfigurationService.isProjectNamedOnCommandLine` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:196` |
| `ConfigurationService.listProjectOutputPaths` | 2 | `ConfigurationService.flatMap(…)`, `ConfigurationService.filter(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:204` |
| `ConfigurationService.listSelectionProbes` | 2 | `ConfigurationService.map(…)`, `ConfigurationService.map(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:222` |
| `ConfigurationService.resolveConfiguration` | 2 | `ConfigurationService.resolveBoundaries`, `ConfigurationService.resolveSelection` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:370` |
| `ConfigurationService.resolveForProject` | 2 | `ConfigurationService.isProjectIncluded`, `ConfigurationService.resolveGraphOutput` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:394` |
| `ProjectFilesService.findEdges` | 2 | `ProjectFilesService.toProjectPath`, `ProjectFilesService.toSorted(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:29` |
| `ProjectFilesService.listFiles` | 2 | `ProjectFilesService.isEntered`, `ProjectFilesService.toSorted(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:101` |
| `TypescriptProjectService.listReferences` | 2 | `TypescriptProjectService.isBeneath`, `TypescriptProjectConfigurationError.constructor` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:46` |
| `TypescriptProjectService.buildProgram` | 2 | `TypescriptProjectService.map(…)`, `TypescriptProjectService.readConfigurations` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:98` |
| `TypescriptProjectService.discoverProjects` | 2 | `TypescriptProjectService.map(…)`, `TypescriptProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:151` |
| `InertFactoriesService.run` | 2 | `InertFactoriesService.on(…)`, `InertFactoriesService.run(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:123` |
| `TypescriptCompilerService.readOptions` | 2 | `TypescriptProjectService.readConfigurations`, `TypescriptCompilerService.adaptOptions` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:133` |
| `TypescriptLoaderService.compileModule` | 2 | `TypescriptCompilerService.compileProgram`, `TypescriptCompilerService.compile` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:79` |
| `TypescriptLoaderService.findOwn` | 2 | `TypescriptLoaderService.readFileName`, `TypescriptCompilerService.resolve` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:98` |
| `TypescriptLoaderService.wrapCommonjs` | 2 | `TypescriptLoaderService.filter(…)`, `TypescriptLoaderService.map(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:342` |
| `ModuleDeclarationsService.listCalls` | 2 | `ModuleDeclarationsService.listDeclarations`, `ModuleDeclarationsService.forEachChild(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-declarations/module-declarations.service.ts:107` |
| `ModuleDeclarationsService.readBindings` | 2 | `ModuleDeclarationsService.readRequires`, `ModuleDeclarationsService.readNames` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-declarations/module-declarations.service.ts:167` |
| `NestjsSourceService.holdsNestjs` | 2 | `NestjsSourceService.readListing`, `NestjsSourceService.importsNestjs` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:61` |
| `NestjsSourceService.importsNestjs` | 2 | `NestjsSourceService.some(…)`, `NestjsSourceService.listSources` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:84` |
| `NestjsSourceService.listSources` | 2 | `ProjectFilesService.listFiles`, `NestjsSourceService.filter(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:95` |
| `ModuleClassesService.listModuleClasses` | 2 | `NestjsSourceService.listModuleFiles`, `ModuleClassesService.importClasses` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-classes/module-classes.service.ts:40` |
| `PythonImportParserService.collectStatement` | 2 | `PythonImportParserService.stripComment`, `PythonImportParserService.countCharacter` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:34` |
| `PythonImportParserService.isTopLevelImportStart` | 2 | `PythonImportParserService.measureIndent`, `PythonImportParserService.stripComment` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:71` |
| `PythonImportParserService.parseStatement` | 2 | `PythonImportParserService.parseFromStatement`, `PythonImportParserService.parseImportStatement` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/modules/python-import-parser/python-import-parser.service.ts:118` |
| `PythonProjectService.discoverProjects` | 2 | `PythonProjectService.map(…)`, `PythonProjectService.filter(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:67` |
| `PythonImportGraphService.buildGraph` | 2 | `PythonProjectService.listSourceFileNames`, `ProjectFilesService.buildImportGraph` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:88` |
| `PythonImportGraphService.findTargets` | 2 | `PythonImportGraphService.map(…)`, `PythonImportParserService.parseImportSpecifiers` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:93` |
| `refine(…)` | 1 | `some(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.constants.ts:29` |
| `InputService.parseCommaDelimitedOption` | 1 | `InputService.map(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:27` |
| `InputService.parsePathOption` | 1 | `InputService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-input/src/modules/input/input.service.ts:53` |
| `OverrideResolutionService.applyOverrides` | 1 | `OverrideResolutionService.resolveOverride` | `projects/ic-suite/codependix/codependix-input/src/modules/override-resolution/override-resolution.service.ts:56` |
| `ConfigurationLoaderService.loadConfigurationModule` | 1 | `ConfigurationLoaderService.readDefaultExport` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:55` |
| `ConfigurationLoaderService.resolveConfigurationPath` | 1 | `ConfigurationFileNotFoundError.constructor` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/configuration-loader/configuration-loader.service.ts:103` |
| `FlagResolutionService.describeAcceptedCheckNames` | 1 | `FlagResolutionService.map(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:34` |
| `FlagResolutionService.validateCheckNames` | 1 | `FlagResolutionService.describeAcceptedCheckNames` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/modules/flag-resolution/flag-resolution.service.ts:72` |
| `ConfigurationService.matchesAnyGlob` | 1 | `ConfigurationService.some(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:88` |
| `ConfigurationService.matchesAnyName` | 1 | `ConfigurationService.matchesAnyGlob` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:93` |
| `ConfigurationService.resolveSelection` | 1 | `ConfigurationService.splitSelectionArgument` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:145` |
| `ConfigurationService.isProjectExcluded` | 1 | `ConfigurationService.matchesAnyName` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:171` |
| `ConfigurationService.flatMap(…)` | 1 | `ConfigurationService.resolveGraphOutput` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:207` |
| `ConfigurationService.map(…)` | 1 | `ConfigurationService.probe` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:242` |
| `ConfigurationService.map(…)` | 1 | `ConfigurationService.probe` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:245` |
| `ConfigurationService.parseCommaDelimitedOption` | 1 | `InputService.parseCommaDelimitedOption` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:300` |
| `ConfigurationService.parseFlagOption` | 1 | `InputService.parseFlagOption` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:305` |
| `ConfigurationService.parseOptionalOption` | 1 | `InputService.parseOptionalOption` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:310` |
| `ConfigurationService.parsePathOption` | 1 | `InputService.parsePathOption` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:315` |
| `ConfigurationService.requireConfigurationPath` | 1 | `ConfigurationPathRequiredError.constructor` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:322` |
| `ConfigurationService.requireProjectConfigurationPath` | 1 | `ProjectConfigurationPathRequiredError.constructor` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:336` |
| `ConfigurationService.requireProjectTsconfigPath` | 1 | `ProjectTsconfigPathRequiredError.constructor` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:353` |
| `ConfigurationService.resolveForWorkspace` | 1 | `ConfigurationService.resolveGraphOutput` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:427` |
| `ConfigurationService.selectMode` | 1 | `FlagResolutionService.selectMode` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:440` |
| `ConfigurationService.touchesFiles` | 1 | `FlagResolutionService.touchesFiles` | `projects/ic-suite/codependix/codependix-input/src/modules/configuration/configuration.service.ts:445` |
| `ProjectFilesService.map(…)` | 1 | `ProjectFilesService.toProjectPath` | `projects/ic-suite/codependix/codependix-input/src/modules/project-files/project-files.service.ts:87` |
| `TypescriptProjectService.parseConfiguration` | 1 | `TypescriptProjectService.readJsonConfigFile(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:78` |
| `TypescriptProjectService.filter(…)` | 1 | `TypescriptProjectService.isBeneath` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:113` |
| `TypescriptProjectService.map(…)` | 1 | `TypescriptProjectService.describeProject` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-project/typescript-project.service.ts:159` |
| `TypescriptImportGraphService.findTargets` | 1 | `TypescriptImportGraphService.flatMap(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:38` |
| `TypescriptImportGraphService.flatMap(…)` | 1 | `TypescriptImportGraphService.resolveImportTarget` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:48` |
| `TypescriptImportGraphService.resolveImportTarget` | 1 | `TypescriptProjectService.toRealPath` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:65` |
| `TypescriptImportGraphService.resolveOwnedFiles` | 1 | `TypescriptImportGraphService.flatMap(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:85` |
| `TypescriptImportGraphService.flatMap(…)` | 1 | `TypescriptImportGraphService.map(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:89` |
| `TypescriptImportGraphService.map(…)` | 1 | `TypescriptProjectService.toRealPath` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:92` |
| `TypescriptImportGraphService.findTargets` | 1 | `TypescriptImportGraphService.findTargets` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-import-graph/typescript-import-graph.service.ts:108` |
| `InertFactoriesService.hold` | 1 | `InertFactoriesService.anonymous` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:47` |
| `InertFactoriesService.anonymous` | 1 | `InertFactoriesService.setTimeout(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:48` |
| `InertFactoriesService.prepare` | 1 | `InertFactoriesService.replace` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:73` |
| `InertFactoriesService.anonymous` | 1 | `InertFactoriesService.hold` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:112` |
| `InertFactoriesService.on(…)` | 1 | `InertFactoriesService.reportRejection` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/inert-factories/inert-factories.service.ts:129` |
| `TypescriptCompilerService.compile` | 1 | `TypescriptCompilerService.isModule` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service.ts:64` |
| `TypescriptLoaderService.markStart` | 1 | `describeStart` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:214` |
| `TypescriptLoaderService.registerHooks` | 1 | `UnsupportedNodeError.constructor` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:244` |
| `TypescriptLoaderService.reportExit` | 1 | `describeExit` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:378` |
| `TypescriptLoaderService.run(…)` | 1 | `TypescriptLoaderService.action(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:385` |
| `TypescriptLoaderService.action(…)` | 1 | `TypescriptLoaderService.importFile` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/modules/typescript-loader/typescript-loader.service.ts:386` |
| `TypescriptService.buildGraph` | 1 | `TypescriptImportGraphService.buildGraph` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:44` |
| `TypescriptService.buildProgram` | 1 | `TypescriptProjectService.buildProgram` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:49` |
| `TypescriptService.discoverProjects` | 1 | `TypescriptProjectService.discoverProjects` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:57` |
| `TypescriptService.loadProject` | 1 | `TypescriptLoaderService.loadProject` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:71` |
| `TypescriptService.readOptions` | 1 | `TypescriptCompilerService.readOptions` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:84` |
| `TypescriptService.resolveImport` | 1 | `TypescriptCompilerService.resolve` | `projects/ic-suite/codependix/codependix-input/src/modules/typescript/typescript.service.ts:89` |
| `isListed` | 1 | `some(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.constants.ts:52` |
| `ModuleDeclarationsService.readFile` | 1 | `ModuleDeclarationsService.readBindings` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-declarations/module-declarations.service.ts:198` |
| `NestjsSourceService.some(…)` | 1 | `NestjsSourceService.some(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:85` |
| `NestjsSourceService.some(…)` | 1 | `isListed` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:125` |
| `NestjsSourceService.explainMissingModules` | 1 | `NestjsSourceService.readSourceFolder` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:149` |
| `NestjsSourceService.isNestjsProject` | 1 | `NestjsSourceService.holdsNestjs` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/nestjs-source.service.ts:158` |
| `ModuleClassesService.importClasses` | 1 | `ModuleClassesService.filter(…)` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-classes/module-classes.service.ts:25` |
| `ModuleClassesService.loadRootModule` | 1 | `ModuleClassesService.importClasses` | `projects/ic-suite/codependix/codependix-input/src/modules/nestjs-source/modules/module-classes/module-classes.service.ts:77` |
| `PythonProjectService.holdsPython` | 1 | `PythonProjectService.listFiles` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:43` |
| `PythonProjectService.listFiles` | 1 | `ProjectFilesService.listFiles` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:55` |
| `PythonProjectService.filter(…)` | 1 | `PythonProjectService.holdsPython` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:73` |
| `PythonProjectService.listSourceFileNames` | 1 | `PythonProjectService.listFiles` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-project/python-project.service.ts:85` |
| `PythonImportGraphService.resolveSpecifierPath` | 1 | `PythonImportGraphService.ascendDirectories` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:57` |
| `PythonImportGraphService.map(…)` | 1 | `PythonImportGraphService.resolveSpecifierPath` | `projects/ic-suite/codependix/codependix-input/src/modules/python/modules/python-import-graph/python-import-graph.service.ts:96` |
| `PythonService.buildGraph` | 1 | `PythonImportGraphService.buildGraph` | `projects/ic-suite/codependix/codependix-input/src/modules/python/python.service.ts:38` |
| `PythonService.discoverProjects` | 1 | `PythonProjectService.discoverProjects` | `projects/ic-suite/codependix/codependix-input/src/modules/python/python.service.ts:46` |

</details>
<!-- callidescope:end -->
