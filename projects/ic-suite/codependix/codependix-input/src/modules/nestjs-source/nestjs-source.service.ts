import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { ProjectFilesService } from "../project-files/project-files.service";

import {
  APPLICATION_START,
  ApplicationStartError,
  DEFAULT_SOURCE_FOLDER,
  EXCLUDED_FOLDER_NAMES,
  manifestSchema,
  MODULE_FILE_SUFFIX,
  MODULE_SOURCE_FILE,
  NESTJS_COMMON,
  NESTJS_IMPORT,
  NESTJS_PROJECT_TAG,
} from "./nestjs-source.constants";

import type {
  DetectionContext,
  ProjectFolder,
  TaggedProject,
} from "../project-files/project-files.types";
import type { ModuleFile, ModuleSource } from "./nestjs-source.types";

/**
 * Tells which projects are NestJS ones and which files declare their modules, by reading source
 * and importing none of it. `@Module` tells a module, and so does the name `*.module.ts`.
 */
@Injectable()
export class NestjsSourceService {
  // 🏗 Dependency Injection

  constructor(private readonly projectFilesService: ProjectFilesService) {}

  // 🔐 Private Fields

  /** Whether each folder read so far holds a NestJS project. */
  private readonly detected = new Map<string, boolean>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The names `@Module` goes by in a file, as its imports from NestJS say. */
  private findDecoratorNames(sourceFile: ts.SourceFile): Set<string> {
    const names = sourceFile.statements.flatMap((statement) => {
      if (
        !ts.isImportDeclaration(statement) ||
        !ts.isStringLiteral(statement.moduleSpecifier) ||
        statement.moduleSpecifier.text !== NESTJS_COMMON
      ) {
        return [];
      }

      const bindings = statement.importClause?.namedBindings;

      if (bindings === undefined) return [];
      if (ts.isNamespaceImport(bindings)) {
        return [`${bindings.name.text}.Module`];
      }

      return bindings.elements
        .filter(
          ({ name, propertyName }) => (propertyName ?? name).text === "Module",
        )
        .map(({ name }) => name.text);
    });

    return new Set(names);
  }

  /** Whether a project, or a manifest above it that its source relies on, has NestJS. */
  private holdsNestjs(
    project: ProjectFolder,
    workingDirectory: string,
  ): boolean {
    if (this.listsNestjs(project.absoluteRoot)) return true;

    for (
      let folder = project.absoluteRoot;
      folder !== workingDirectory && folder !== path.dirname(folder);
    ) {
      folder = path.dirname(folder);

      if (this.listsNestjs(folder)) return this.importsNestjs(project);
    }

    return false;
  }

  /** Whether any source file of a project imports NestJS. */
  private importsNestjs(project: ProjectFolder): boolean {
    return this.listSources(project, project.absoluteRoot).some((fileName) =>
      NESTJS_IMPORT.test(readFileSync(fileName, "utf8")),
    );
  }

  /** Whether a folder's manifest depends on NestJS. */
  private listsNestjs(folder: string): boolean {
    const { config } = ts.readConfigFile(
      path.join(folder, "package.json"),
      (file) => ts.sys.readFile(file),
    ) as { config?: unknown };
    const { data } = manifestSchema.safeParse(config);

    return Object.values(data ?? {}).some(
      (names) => NESTJS_COMMON in names || "@nestjs/core" in names,
    );
  }

  /** The TypeScript files beneath one folder of a project. */
  private listSources(
    { nestedRoots }: ProjectFolder,
    directory: string,
  ): string[] {
    return this.projectFilesService.listFiles({
      directory,
      excludedNames: EXCLUDED_FOLDER_NAMES,
      nestedRoots,
      pattern: MODULE_SOURCE_FILE,
    });
  }

  /** Reads one file's module classes, without importing it. */
  private readModules(fileName: string, text: string): string[] {
    if (!text.includes(NESTJS_COMMON)) return [];

    const sourceFile = ts.createSourceFile(
      fileName,
      text,
      ts.ScriptTarget.Latest,
    );
    const decorators = this.findDecoratorNames(sourceFile);

    return sourceFile.statements
      .filter((node) => ts.isClassDeclaration(node))
      .flatMap((node) =>
        (ts.getDecorators(node) ?? []).some(
          ({ expression }) =>
            ts.isCallExpression(expression) &&
            decorators.has(expression.expression.getText(sourceFile)),
        )
          ? [node.name?.text ?? "default"]
          : [],
      );
  }

  // 🌎 Public Methods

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

  /**
   * The files declaring a project's modules, sorted, its root module's included. A file that starts
   * an application is skipped in one with a root module, and refused in a library.
   */
  public listModuleFiles(project: ModuleSource): ModuleFile[] {
    const { absoluteRoot, rootModuleFile, sourceFolder } = project;
    const folder = path.join(
      absoluteRoot,
      sourceFolder ?? DEFAULT_SOURCE_FOLDER,
    );
    const found = this.listSources(
      project,
      sourceFolder === undefined && !existsSync(folder) ? absoluteRoot : folder,
    );
    const files = new Set(found);
    if (rootModuleFile !== undefined) files.add(rootModuleFile);

    return [...files].flatMap((fileName) => {
      const text = readFileSync(fileName, "utf8");
      const file = {
        fileName,
        isModuleFile: fileName.endsWith(MODULE_FILE_SUFFIX),
        moduleNames: this.readModules(fileName, text),
      };

      if (file.isModuleFile || fileName === rootModuleFile) return [file];
      if (file.moduleNames.length === 0) return [];
      if (!APPLICATION_START.test(text)) return [file];
      if (rootModuleFile === undefined) throw new ApplicationStartError(file);

      return [];
    });
  }
}
