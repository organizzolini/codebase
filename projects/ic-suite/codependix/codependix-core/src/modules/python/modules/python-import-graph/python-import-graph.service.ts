import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ProjectFilesService } from "../../../project-files/project-files.service";
import {
  PYTHON_FILE_EXTENSION,
  PYTHON_PACKAGE_INIT_FILE_NAME,
} from "../../python.constants";
import { PythonProjectService } from "../python-project/python-project.service";

import { PythonImportParserService } from "./modules/python-import-parser/python-import-parser.service";

import type { PythonProject } from "../../python.types";
import type { PythonImportSpecifier } from "./modules/python-import-parser/python-import-parser.types";
import type { PythonImportGraph } from "@codependix/interface";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Builds a Python project's file-level import graph and renders it. An absolute
 * specifier resolves from the project root; a relative one from the importing file's
 * directory. Only edges to files this project owns are kept.
 */
@Injectable()
/* v8 ignore stop */
export class PythonImportGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly projectFilesService: ProjectFilesService,
    private readonly pythonImportParserService: PythonImportParserService,
    private readonly pythonProjectService: PythonProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Walks a directory upward a number of levels. */
  private ascendDirectories(directory: string, levels: number): string {
    let result = directory;

    for (let count = 0; count < levels; count += 1) {
      result = path.dirname(result);
    }

    return result;
  }

  /**
   * Resolves an import specifier to an absolute path on disk. `from . import name`
   * resolves to the package's `__init__.py`.
   */
  private resolveSpecifierPath(args: {
    containingFileName: string;
    project: PythonProject;
    specifier: PythonImportSpecifier;
  }): string | undefined {
    const { containingFileName, project, specifier } = args;
    const baseDirectory =
      specifier.level === 0
        ? project.absoluteRoot
        : this.ascendDirectories(
            path.dirname(containingFileName),
            specifier.level - 1,
          );
    const relativeSegments =
      specifier.modulePath.length === 0 ? [] : specifier.modulePath.split(".");
    const candidateBase = path.join(baseDirectory, ...relativeSegments);

    if (relativeSegments.length > 0) {
      const moduleFile = `${candidateBase}${PYTHON_FILE_EXTENSION}`;

      if (existsSync(moduleFile)) return moduleFile;
    }

    const packageFile = path.join(candidateBase, PYTHON_PACKAGE_INIT_FILE_NAME);

    return existsSync(packageFile) ? packageFile : undefined;
  }

  // 🌎 Public Methods

  /** Builds a Python project's internal file-level import Graph. */
  buildGraph(project: PythonProject): PythonImportGraph {
    const sourceFileNames =
      this.pythonProjectService.listSourceFileNames(project);

    return this.projectFilesService.buildImportGraph({
      findTargets: (sourceFileName) =>
        this.pythonImportParserService
          .parseImportSpecifiers(readFileSync(sourceFileName, "utf8"))
          .map((specifier) =>
            this.resolveSpecifierPath({
              containingFileName: sourceFileName,
              project,
              specifier,
            }),
          ),
      ownedFileNames: new Set(sourceFileNames),
      project,
      sourceFileNames,
    });
  }
}
