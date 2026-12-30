import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { Injectable } from "@nestjs/common";
import { ModulesContainer, NestFactory } from "@nestjs/core";

import { LoggerService } from "@codebase/observability";

import { SyntheticRootModule } from "./nestjs-project-synthetic.module";
import {
  classOf,
  NESTJS_PREVIEW_CONTEXT_OPTIONS,
  NESTJS_PROJECT_IGNORED_MODULES,
  NESTJS_PROJECT_MODULE_FILE_SUFFIX,
  NESTJS_PROJECT_SYNTHETIC_IGNORED_MODULES,
  NESTJS_PROJECT_TAG,
} from "./nestjs-project.constants";

import type {
  NestjsExploredModule,
  NestjsProject,
  NestjsRootModule,
} from "./nestjs-project.types";
import type {
  DynamicModule,
  INestApplicationContext,
  Type,
} from "@nestjs/common";

/**
 * Discovers the workspace's `framework:nestjs` projects and explores each one's container.
 *
 * Exploration runs the container in NestJS preview mode, which registers modules and providers
 * without instantiating them, so no database is contacted. Projects are discovered from Nx tags.
 */
@Injectable()
export class NestjsProjectService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(NestjsProjectService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Roots a package that bootstraps nothing in every module it defines. */
  private async buildSyntheticRootModule(
    project: NestjsProject,
  ): Promise<DynamicModule> {
    const moduleFiles = this.findModuleFiles(
      path.join(project.absoluteRoot, "src"),
    );
    const loadedClasses: Type<unknown>[] = [];

    // One file at a time: modules that share an import, as a container's
    // modules usually do, must not race to evaluate it. A shared file
    // evaluated twice yields two classes of one name, and the container then
    // counts one more module than the project defines.
    for (const file of moduleFiles) {
      loadedClasses.push(...(await this.loadModuleClasses(file)));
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

  /** Finds every module definition file beneath a directory. */
  private findModuleFiles(directory: string): string[] {
    if (!existsSync(directory)) return [];

    const moduleFiles: string[] = [];

    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const target = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        moduleFiles.push(...this.findModuleFiles(target));
      } else if (entry.name.endsWith(NESTJS_PROJECT_MODULE_FILE_SUFFIX)) {
        moduleFiles.push(target);
      }
    }

    return moduleFiles.toSorted((first, second) => first.localeCompare(second));
  }

  /**
   * Imports a module file by path. A CommonJS host turns `import()` into `require()`, which takes
   * no file URL; only Windows needs one for a native import.
   */
  private async importModuleFile(
    file: string,
  ): Promise<Record<string, Type<unknown> | undefined>> {
    return (await import(
      process.platform === "win32" ? pathToFileURL(file).href : file
    )) as Record<string, Type<unknown> | undefined>;
  }

  /** Imports a module file and returns every module class it exports. */
  private async loadModuleClasses(file: string): Promise<Type<unknown>[]> {
    const loaded = await this.importModuleFile(file);

    return Object.entries(loaded)
      .filter(
        (entry): entry is [string, Type<unknown>] =>
          entry[0].endsWith("Module") && typeof entry[1] === "function",
      )
      .map(([, moduleClass]) => moduleClass);
  }

  /** Imports a root module file and returns the module class it exports. */
  private async loadRootModule(
    rootModuleFile: string,
    rootModuleExport: string,
  ): Promise<Type<unknown>> {
    const loaded = await this.importModuleFile(rootModuleFile);
    const rootModule = loaded[rootModuleExport];

    if (typeof rootModule !== "function") {
      throw new TypeError(
        `Expected ${rootModuleFile} to export a ${rootModuleExport} class`,
      );
    }

    return rootModule;
  }

  // 🌎 Public Methods

  /** Describes a project, noting whether it bootstraps a root module. */
  describeProject(
    absoluteRoot: string,
    name: string,
    rootModule?: NestjsRootModule,
  ): NestjsProject {
    return {
      absoluteRoot,
      name,
      rootModuleExport: rootModule?.export,
      rootModuleFile:
        rootModule === undefined
          ? undefined
          : path.join(absoluteRoot, rootModule.file),
    };
  }

  /**
   * Keeps the Nx projects tagged `framework:nestjs`, in input order, and describes each one.
   */
  discoverProjects(
    projects: { absoluteRoot: string; name: string; tags: string[] }[],
    rootModules: Readonly<Record<string, NestjsRootModule>>,
  ): NestjsProject[] {
    return projects
      .filter((project) => this.isNestjsProject(project))
      .map((project) =>
        this.describeProject(
          project.absoluteRoot,
          project.name,
          rootModules[project.name],
        ),
      );
  }

  /** Explores a project's container in preview mode and returns its tree. */
  async exploreProject(
    project: NestjsProject,
  ): Promise<NestjsExploredModule[]> {
    const { rootModuleExport, rootModuleFile } = project;
    const rootModule =
      rootModuleFile === undefined || rootModuleExport === undefined
        ? await this.buildSyntheticRootModule(project)
        : await this.loadRootModule(rootModuleFile, rootModuleExport);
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

  /** Reports whether a project's Nx tags mark it as a NestJS project. */
  isNestjsProject(project: { tags: string[] }): boolean {
    return project.tags.includes(NESTJS_PROJECT_TAG);
  }

  /** Each module class of a project, with its declaring file. */
  public async listModuleClasses(
    project: NestjsProject,
  ): Promise<Map<Type<unknown>, string>> {
    const moduleFiles = this.findModuleFiles(
      path.join(project.absoluteRoot, "src"),
    );

    if (
      project.rootModuleFile !== undefined &&
      !moduleFiles.includes(project.rootModuleFile)
    ) {
      moduleFiles.push(project.rootModuleFile);
    }

    const declaringFiles = new Map<Type<unknown>, string>();

    for (const file of moduleFiles) {
      const relativePath = path
        .relative(project.absoluteRoot, file)
        .replaceAll("\\", "/");
      const loadedClasses = await this.loadModuleClasses(file);

      for (const moduleClass of loadedClasses) {
        declaringFiles.set(moduleClass, relativePath);
      }
    }

    return declaringFiles;
  }
}
