import path from "node:path";

import {
  ModuleClassesService,
  NestjsSourceService,
  TypescriptService,
} from "@codependix/input";
import { Injectable } from "@nestjs/common";
import { ModulesContainer } from "@nestjs/core";

import { LoggerService } from "@codebase/observability";

import { SyntheticRootModule } from "./nestjs-project-synthetic.module";
import {
  classOf,
  createNestFactory,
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
  ImportFile,
  ProjectFolder,
  TaggedProject,
} from "@codependix/input";
import type { INestApplicationContext, Type } from "@nestjs/common";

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
    private readonly moduleClassesService: ModuleClassesService,
    private readonly nestjsSourceService: NestjsSourceService,
    private readonly typescriptService: TypescriptService,
  ) {
    this.logger.setContext(NestjsProjectService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds a project's container, from its root module or else from every module it defines. */
  private async bootProject(
    project: NestjsProject,
    importFile: ImportFile,
  ): Promise<NestjsExploredModule[]> {
    const { rootModuleExport, rootModuleFile } = project;
    const rootModule =
      rootModuleFile === undefined || rootModuleExport === undefined
        ? undefined
        : await this.moduleClassesService.loadRootModule(
            rootModuleFile,
            rootModuleExport,
            importFile,
          );
    const classes = await this.moduleClassesService.listModuleClasses(
      project,
      importFile,
    );
    const declaringFiles = new Map(
      [...classes].map(([moduleClass, file]) => [moduleClass.name, file]),
    );
    const application = await createNestFactory().createApplicationContext(
      rootModule ?? SyntheticRootModule.forModules([...classes.keys()]),
      NESTJS_PREVIEW_CONTEXT_OPTIONS,
    );

    try {
      const tree = this.exploreContainer(application, [
        ...NESTJS_PROJECT_IGNORED_MODULES,
        ...(rootModule === undefined
          ? NESTJS_PROJECT_SYNTHETIC_IGNORED_MODULES
          : []),
      ]);

      return tree.map((node) => ({
        ...node,
        declaringFile: declaringFiles.get(node.name),
      }));
    } finally {
      this.logger.debug("🚀 Booted a project's container", undefined, {
        project: project.name,
      });
      await application.close();
    }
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

  /** Imports a project's files, warning of each rejection that its code leaves unhandled. */
  private async loadProject<Result>(
    project: NestjsProject,
    action: (importFile: ImportFile) => Promise<Result>,
  ): Promise<Result> {
    return this.typescriptService.loadProject(project, action, (reason) => {
      const message = reason instanceof Error ? reason.message : String(reason);

      this.logger.warn(
        "🫨 Ignored a rejection that a project's code did not handle",
        undefined,
        {
          project: project.name,
          // The lines after the first list what required the file.
          reason: message.split("\n")[0],
        },
      );
    });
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

  /** Why a project's container holds no module of its own. */
  public explainMissingModules(project: NestjsProject): string {
    return this.nestjsSourceService.explainMissingModules(project);
  }

  /** Explores a project's container in preview mode and returns its tree. */
  async exploreProject(
    project: NestjsProject,
  ): Promise<NestjsExploredModule[]> {
    // Its files stay loadable until the container has every module, since
    // asynchronous `imports` may import more of them.
    return this.loadProject(project, async (importFile) =>
      this.bootProject(project, importFile),
    );
  }

  /** Each module class of a project, with its declaring file. */
  public async listModuleClasses(
    project: NestjsProject,
  ): Promise<Map<Type<unknown>, string>> {
    return this.loadProject(project, async (importFile) =>
      this.moduleClassesService.listModuleClasses(project, importFile),
    );
  }
}
