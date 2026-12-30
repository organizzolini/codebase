import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { ProjectFilesService } from "../../../project-files/project-files.service";
import { DECLARATION_FILE_EXTENSION } from "../../typescript.constants";
import { TypescriptProjectService } from "../typescript-project/typescript-project.service";

import type {
  TypescriptProgram,
  TypescriptProjectProgram,
} from "../../typescript.types";
import type { TypescriptImportGraph } from "@codependix/interface";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Builds a project's file-level import graph from its `ts.Program`, and renders it.
 *
 * Specifiers resolve through `ts.resolveModuleName` with the same host and options the
 * program was built with, so path aliases and NodeNext `.js` imports resolve as `tsc` would.
 */
@Injectable()
/* v8 ignore stop */
export class TypescriptImportGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly projectFilesService: ProjectFilesService,
    private readonly typescriptProjectService: TypescriptProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every file one source file's import declarations lead to. */
  private findTargets(
    typescriptProgram: TypescriptProgram | undefined,
    sourceFileName: string,
  ): (string | undefined)[] {
    const sourceFile = typescriptProgram?.program.getSourceFile(sourceFileName);

    /* v8 ignore next -- sourceFileName always comes from this same program's
       own root file names, so the program always has a source file for it */
    if (sourceFile === undefined || typescriptProgram === undefined) return [];

    return sourceFile.statements.flatMap((statement) =>
      ts.isImportDeclaration(statement) &&
      /* v8 ignore next -- an ImportDeclaration's moduleSpecifier is always a
         string literal by grammar; the guard only narrows the type */
      ts.isStringLiteral(statement.moduleSpecifier)
        ? [
            this.resolveImportTarget({
              containingFileName: sourceFileName,
              specifier: statement.moduleSpecifier.text,
              typescriptProgram,
            }),
          ]
        : [],
    );
  }

  /** Resolves an import specifier to a real, absolute file path. */
  private resolveImportTarget(args: {
    containingFileName: string;
    specifier: string;
    typescriptProgram: TypescriptProgram;
  }): string | undefined {
    const { containingFileName, specifier, typescriptProgram } = args;
    const resolution = ts.resolveModuleName(
      specifier,
      containingFileName,
      typescriptProgram.options,
      typescriptProgram.host,
    );
    const resolvedFileName = resolution.resolvedModule?.resolvedFileName;

    return resolvedFileName === undefined
      ? undefined
      : this.typescriptProjectService.toRealPath(resolvedFileName);
  }

  /** The real, absolute path of every file a project owns, with its program. */
  private resolveOwnedFiles(
    projectProgram: TypescriptProjectProgram,
  ): Map<string, TypescriptProgram> {
    return new Map(
      projectProgram.programs.flatMap((typescriptProgram) =>
        typescriptProgram.program
          .getRootFileNames()
          .map((fileName) => [
            this.typescriptProjectService.toRealPath(fileName),
            typescriptProgram,
          ]),
      ),
    );
  }

  // 🌎 Public Methods

  /** Builds a project's internal file-level import Graph from its programs. */
  buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph {
    const ownedFiles = this.resolveOwnedFiles(projectProgram);
    const ownedFileNames = new Set(ownedFiles.keys());

    return this.projectFilesService.buildImportGraph({
      findTargets: (sourceFileName) =>
        this.findTargets(ownedFiles.get(sourceFileName), sourceFileName),
      ownedFileNames,
      project: projectProgram.project,
      // A declaration file may be imported, but is no source of its own.
      sourceFileNames: [...ownedFileNames].filter(
        (fileName) => !fileName.endsWith(DECLARATION_FILE_EXTENSION),
      ),
    });
  }
}
