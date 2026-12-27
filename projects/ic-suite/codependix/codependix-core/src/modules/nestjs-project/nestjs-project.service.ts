import path from "node:path";

import { NestjsSourceService, TypescriptService } from "@codependix/input";
import { Injectable } from "@nestjs/common";
import { ModulesContainer, NestFactory } from "@nestjs/core";

import { LoggerService } from "@codebase/observability";

import { SyntheticRootModule } from "./nestjs-project-synthetic.module";
import {
  classOf,
  NESTJS_PREVIEW_CONTEXT_OPTIONS,
  NESTJS_PROJECT_IGNORED_MODULES,
  NESTJS_PROJECT_SYNTHETIC_IGNORED_MODULES,
} from "./nestjs-project.constants";

import type {
  NestjsConfiguration,
  NestjsExploredModule,
  NestjsProject,
} from "./nestjs-project.types";
import type {
  ModuleFile,
  ProjectFolder,
  TaggedProject,
} from "@codependix/input";
import type {
  DynamicModule,
  INestApplicationContext,
  Type,
} from "@nestjs/common";

/**
 * Describes the workspace's NestJS projects and explores each one's container.
 *
 * Exploration runs the container in NestJS preview mode, which registers modules and providers
 * without instantiating them, so no database is contacted.
 */
@Injectable()
export class NestjsProjectService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly nestjsSourceService: NestjsSourceService,
    private readonly typescriptService: TypescriptService,
  ) {
    this.logger.setContext(NestjsProjectService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Roots a package that bootstraps nothing in every module it defines. */
  private async buildSyntheticRootModule(
    project: NestjsProject,
  ): Promise<DynamicModule> {
    const moduleFiles = this.nestjsSourceService.listModuleFiles(project);
    const loadedClasses: Type<unknown>[] = [];

    // One file at a time: modules that share an import, as a container's
    // modules usually do, must not race to evaluate it. A shared file
    // evaluated twice yields two classes of one name, and the container then
    // counts one more module than the project defines.
    for (const file of moduleFiles) {
      loadedClasses.push(...(await this.loadModuleClasses(file, project)));
    }

    return SyntheticRootModule.forModules(loadedClasses);
  }

  /**
   * Lists every module with its imports, in registration order, skipping ignored ones.
   * A global module appears as an import of every module.
   */
  private exploreContainer(
    application: INestApplicationContext,
    ignoredModules: RegExp[],
  ): NestjsExploredModule[] {
    const modules = [...application.get(ModulesContainer).values()];
    const exploredNames = new Set<string>();

    for (const { name } of modules) {
      if (!ignoredModules.some((pattern) => pattern.test(name))) {
        exploredNames.add(name);
      }
    }

    const explored: NestjsExploredModule[] = [];

    for (const module of modules) {
      const { imports, name } = module;

      if (!exploredNames.has(name)) continue;

      const imported = [...imports].filter((importedModule) =>
        exploredNames.has(importedModule.name),
      );

      explored.push({
        importedClasses: imported.map((importedModule) =>
          classOf(importedModule),
        ),
        imports: imported.map((importedModule) => importedModule.name),
        moduleClass: classOf(module),
        name,
      });
    }

    return explored;
  }

  /** The classes a module file exports, by name, imported as its project compiles it. */
  private async importClasses(
    fileName: string,
    { tsconfigPath }: NestjsProject,
  ): Promise<Map<string, Type<unknown>>> {
    const loaded = await this.typescriptService.importFile({
      fileName,
      tsconfigPath,
    });

    return new Map(
      Object.entries(loaded).filter(
        (entry): entry is [string, Type<unknown>] =>
          typeof entry[1] === "function",
      ),
    );
  }

  /** Imports a module file and returns every module class it exports. */
  private async loadModuleClasses(
    { fileName, isModuleFile, moduleNames }: ModuleFile,
    project: NestjsProject,
  ): Promise<Type<unknown>[]> {
    const loaded = await this.importClasses(fileName, project);
    const classes = [...loaded]
      .filter(
        ([key, exported]) =>
          (isModuleFile && key.endsWith("Module")) ||
          moduleNames.includes(key) ||
          moduleNames.includes(exported.name),
      )
      .map(([, moduleClass]) => moduleClass);

    return [...new Set(classes)];
  }

  /** Imports a root module file and returns the module class it exports. */
  private async loadRootModule(
    project: NestjsProject,
    rootModuleFile: string,
    rootModuleExport: string,
  ): Promise<Type<unknown>> {
    const loaded = await this.importClasses(rootModuleFile, project);
    const rootModule = loaded.get(rootModuleExport);

    if (rootModule === undefined) {
      throw new TypeError(
        `Expected ${rootModuleFile} to export a ${rootModuleExport} class`,
      );
    }

    return rootModule;
  }

  // 🌎 Public Methods

  /** Describes a project, noting whether it bootstraps a root module. */
  describeProject(
    { absoluteRoot, name, nestedRoots }: ProjectFolder,
    configuration: NestjsConfiguration,
  ): NestjsProject {
    const rootModule = configuration.nestjsRootModules[name];

    return {
      absoluteRoot,
      name,
      nestedRoots,
      rootModuleExport: rootModule?.export,
      rootModuleFile:
        rootModule === undefined
          ? undefined
          : path.join(absoluteRoot, rootModule.file),
      sourceFolder: configuration.nestjsSourceFolder,
      tsconfigPath: path.join(absoluteRoot, configuration.projectTsconfigPath),
    };
  }

  /** Keeps the NestJS projects, in input order, and describes each one. */
  discoverProjects(
    projects: TaggedProject[],
    configuration: NestjsConfiguration,
    workingDirectory: string,
  ): NestjsProject[] {
    const { projectDetection } = configuration;

    return projects
      .filter((project) =>
        this.nestjsSourceService.isNestjsProject(project, {
          projectDetection,
          workingDirectory,
        }),
      )
      .map((project) => this.describeProject(project, configuration));
  }

  /** Explores a project's container in preview mode and returns its tree. */
  async exploreProject(
    project: NestjsProject,
  ): Promise<NestjsExploredModule[]> {
    const { rootModuleExport, rootModuleFile } = project;
    const rootModule =
      rootModuleFile === undefined || rootModuleExport === undefined
        ? await this.buildSyntheticRootModule(project)
        : await this.loadRootModule(project, rootModuleFile, rootModuleExport);
    const declaringFiles = new Map(
      [...(await this.listModuleClasses(project))].map(
        ([moduleClass, file]) => [moduleClass.name, file],
      ),
    );

    const application = await NestFactory.createApplicationContext(
      rootModule,
      NESTJS_PREVIEW_CONTEXT_OPTIONS,
    );

    let tree: NestjsExploredModule[];

    try {
      tree = this.exploreContainer(application, [
        ...NESTJS_PROJECT_IGNORED_MODULES,
        ...(rootModuleFile === undefined
          ? NESTJS_PROJECT_SYNTHETIC_IGNORED_MODULES
          : []),
      ]);
    } finally {
      this.logger.debug("🚀 Booted a project's container", undefined, {
        project: project.name,
      });
      await application.close();
    }

    return tree.map((node) => ({
      ...node,
      declaringFile: declaringFiles.get(node.name),
    }));
  }

  /** Each module class of a project, with its declaring file. */
  public async listModuleClasses(
    project: NestjsProject,
  ): Promise<Map<Type<unknown>, string>> {
    const declaringFiles = new Map<Type<unknown>, string>();

    for (const file of this.nestjsSourceService.listModuleFiles(project)) {
      const relativePath = path
        .relative(project.absoluteRoot, file.fileName)
        .replaceAll("\\", "/");
      const loadedClasses = await this.loadModuleClasses(file, project);

      for (const moduleClass of loadedClasses) {
        declaringFiles.set(moduleClass, relativePath);
      }
    }

    return declaringFiles;
  }
}
