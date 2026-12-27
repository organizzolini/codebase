import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { ProjectFilesService } from "../project-files/project-files.service";
import { TypescriptService } from "../typescript/typescript.service";

import { ModuleDeclarationsService } from "./modules/module-declarations/module-declarations.service";
import {
  DEFAULT_SOURCE_FOLDER,
  EXCLUDED_FOLDER_NAMES,
  isListed,
  JAVASCRIPT_EXTENSION,
  manifestSchema,
  MODULE_FILE,
  MODULE_SOURCE_FILE,
  NESTJS_PACKAGES,
  NESTJS_PROJECT_TAG,
} from "./nestjs-source.constants";

import type {
  DetectionContext,
  ProjectFolder,
  TaggedProject,
} from "../project-files/project-files.types";
import type {
  ModuleFile,
  ModuleSource,
  NestjsListing,
} from "./nestjs-source.types";

/**
 * Tells which projects are NestJS ones and which files declare their modules, by reading source
 * and importing none of it. `@Module` tells a module, and so does the name `*.module.ts`.
 */
@Injectable()
export class NestjsSourceService {
  // 🏗 Dependency Injection

  constructor(
    private readonly moduleDeclarationsService: ModuleDeclarationsService,
    private readonly projectFilesService: ProjectFilesService,
    private readonly typescriptService: TypescriptService,
  ) {}

  // 🔐 Private Fields

  /** Whether each folder read so far holds a NestJS project. */
  private readonly detected = new Map<string, boolean>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Whether a project is one by its own manifest, or by a manifest above it or its development
   * dependencies together with an import of NestJS in its source.
   */
  private holdsNestjs(
    project: ProjectFolder,
    workingDirectory: string,
  ): boolean {
    const own = this.readListing(project.absoluteRoot);
    if (own === "runtime") return true;

    let isAvailable = own === "development";

    for (
      let folder = project.absoluteRoot;
      !isAvailable &&
      folder !== workingDirectory &&
      folder !== path.dirname(folder);
    ) {
      folder = path.dirname(folder);
      isAvailable = this.readListing(folder) !== "none";
    }

    return isAvailable && this.importsNestjs(project);
  }

  /** Whether any source file of a project imports NestJS; its text or a comment does not count. */
  private importsNestjs(project: ProjectFolder): boolean {
    return this.listSources(project, project.absoluteRoot).some((fileName) =>
      ts
        .preProcessFile(readFileSync(fileName, "utf8"), true, true)
        .importedFiles.some((imported) =>
          NESTJS_PACKAGES.includes(imported.fileName),
        ),
    );
  }

  /** The source files beneath one folder of a project, without the output of any beside it. */
  private listSources(
    { nestedRoots }: ProjectFolder,
    directory: string,
  ): string[] {
    const files = this.projectFilesService.listFiles({
      directory,
      excludedNames: EXCLUDED_FOLDER_NAMES,
      nestedRoots,
      pattern: MODULE_SOURCE_FILE,
    });
    const listed = new Set(files);

    return files.filter((fileName) => {
      const source = fileName.replace(JAVASCRIPT_EXTENSION, ".$1ts$2");

      return (
        source === fileName || !(listed.has(source) || listed.has(`${source}x`))
      );
    });
  }

  /** How a folder's manifest lists NestJS. */
  private readListing(folder: string): NestjsListing {
    const { config } = ts.readConfigFile(
      path.join(folder, "package.json"),
      (file) => ts.sys.readFile(file),
    ) as { config?: unknown };
    const { data } = manifestSchema.safeParse(config);
    const { devDependencies = {}, ...others } = data ?? {};

    if (Object.values(others).some((names) => isListed(names)))
      return "runtime";

    return isListed(devDependencies) ? "development" : "none";
  }

  /** The folder a project's modules are read from. */
  private readSourceFolder({
    absoluteRoot,
    sourceFolder,
  }: ModuleSource): string {
    const folder = path.join(
      absoluteRoot,
      sourceFolder ?? DEFAULT_SOURCE_FOLDER,
    );

    return sourceFolder === undefined && !existsSync(folder)
      ? absoluteRoot
      : folder;
  }

  // 🌎 Public Methods

  /** Why a project has no module, as a log line says it. */
  public explainMissingModules(project: ModuleSource): string {
    const folder = this.readSourceFolder(project);

    return existsSync(folder)
      ? `no exported module found in ${folder}`
      : `no such folder: ${folder}`;
  }

  /** Whether a project is a NestJS one, by its tag or by what it contains. */
  public isNestjsProject(
    project: TaggedProject,
    { projectDetection, workingDirectory }: DetectionContext,
  ): boolean {
    if (project.tags.includes(NESTJS_PROJECT_TAG)) return true;
    if (projectDetection === "tags") return false;

    const held =
      this.detected.get(project.absoluteRoot) ??
      this.holdsNestjs(project, workingDirectory);
    this.detected.set(project.absoluteRoot, held);

    return held;
  }

  /** The files declaring a project's modules, sorted, its root module's included. */
  public listModuleFiles(project: ModuleSource): ModuleFile[] {
    const { rootModuleFile } = project;
    const files = new Set(
      this.listSources(project, this.readSourceFolder(project)),
    );
    if (rootModuleFile !== undefined) files.add(rootModuleFile);

    const options = this.typescriptService.readOptions(project);
    const moduleFiles: ModuleFile[] = [];

    for (const fileName of files) {
      const isModuleFile = MODULE_FILE.test(fileName);
      const moduleNames = this.moduleDeclarationsService.findModules(
        fileName,
        options,
      );

      if (
        isModuleFile ||
        moduleNames.length > 0 ||
        fileName === rootModuleFile
      ) {
        moduleFiles.push({ fileName, isModuleFile, moduleNames });
      }
    }

    return moduleFiles;
  }
}
