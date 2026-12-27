import { existsSync, readFileSync } from "node:fs";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import {
  DECORATOR_LINE,
  TYPESCRIPT_SOURCE,
} from "../../../../typescript.constants";
import { TypescriptProjectService } from "../../../typescript-project/typescript-project.service";

import {
  INSTALLED_FOLDER,
  LOADED_COMPILER_OPTIONS,
  NODE_COMPILER_OPTIONS,
  PROGRAM_COMPILER_OPTIONS,
  SOURCE_FILE,
} from "./typescript-compiler.constants";

import type {
  ProjectOptions,
  TypescriptProject,
} from "../../../../typescript.types";

/**
 * Compiles a project's files, and finds what they import, under the options of the configuration
 * that names each: one file at a time, or as a program where only that tells a type from a value.
 */
@Injectable()
export class TypescriptCompilerService {
  // 🏗 Dependency Injection

  constructor(
    private readonly typescriptProjectService: TypescriptProjectService,
  ) {}

  // 🔐 Private Fields

  /** Each project's compiler options, read once. */
  private readonly optionsByProject = new Map<string, ProjectOptions>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One configuration's options, changed to what Node can run. */
  private adaptOptions(options: ts.CompilerOptions): ts.CompilerOptions {
    const isKept =
      options.jsx === undefined ||
      options.jsx === ts.JsxEmit.Preserve ||
      options.jsx === ts.JsxEmit.ReactNative;

    return {
      ...options,
      ...LOADED_COMPILER_OPTIONS,
      // Node runs no JSX, which these leave to a bundler.
      ...(isKept && { jsx: ts.JsxEmit.React }),
    };
  }

  // 🌎 Public Methods

  /** Compiles one file into the kind of module its package says it is. */
  public compile(fileName: string, projectOptions: ProjectOptions): string {
    const options = projectOptions.byFile.get(fileName) ?? projectOptions.first;
    const isModule = this.isModule(fileName);

    return ts.transpileModule(readFileSync(fileName, "utf8"), {
      compilerOptions: {
        ...options,
        module: isModule ? ts.ModuleKind.ESNext : ts.ModuleKind.CommonJS,
        // Kept in CommonJS, `import` would not compile to `require`.
        verbatimModuleSyntax: isModule && options.verbatimModuleSyntax === true,
      },
      fileName,
    }).outputText;
  }

  /**
   * Compiles ES modules, and those they lead to, as `tsc` does: an import of nothing but types is
   * dropped, which one file alone cannot tell.
   */
  public compileProgram(
    fileNames: readonly string[],
    options: ProjectOptions,
  ): Map<string, string> {
    const program = ts.createProgram({
      options: {
        ...(options.byFile.get(fileNames[0] ?? "") ?? options.first),
        ...PROGRAM_COMPILER_OPTIONS,
      },
      rootNames: fileNames,
    });
    const compiled = new Map<string, string>();

    for (const sourceFile of program.getSourceFiles()) {
      if (
        this.isCompiled(sourceFile.fileName) &&
        this.isModule(sourceFile.fileName)
      ) {
        program.emit(sourceFile, (_target, text) => {
          compiled.set(sourceFile.fileName, text);
        });
      }
    }

    return compiled;
  }

  /** Whether Node cannot run a file: TypeScript, or JavaScript with decorators. */
  public isCompiled(fileName: string): boolean {
    return (
      TYPESCRIPT_SOURCE.test(fileName) ||
      (SOURCE_FILE.test(fileName) &&
        !fileName.includes(INSTALLED_FOLDER) &&
        DECORATOR_LINE.test(readFileSync(fileName, "utf8")))
    );
  }

  /** Whether a file is an ES module, by its extension or by its package, as Node tells. */
  public isModule(fileName: string): boolean {
    return (
      ts.getImpliedNodeFormatForFile(
        fileName,
        undefined,
        ts.sys,
        NODE_COMPILER_OPTIONS,
      ) === ts.ModuleKind.ESNext
    );
  }

  /** The options of every configuration of a project; none of its own for one without any. */
  public readOptions(project: TypescriptProject): ProjectOptions {
    const known = this.optionsByProject.get(project.tsconfigPath);
    if (known !== undefined) return known;

    const configurations = existsSync(project.tsconfigPath)
      ? this.typescriptProjectService.readConfigurations(project)
      : [];
    const byFile = new Map<string, ts.CompilerOptions>();
    const read: ts.CompilerOptions[] = [];

    for (const { fileNames, options } of configurations) {
      const adapted = this.adaptOptions(options);
      read.push(adapted);

      for (const fileName of fileNames) {
        if (!byFile.has(fileName)) byFile.set(fileName, adapted);
      }
    }

    const options = { byFile, first: read[0] ?? this.adaptOptions({}) };
    this.optionsByProject.set(project.tsconfigPath, options);

    return options;
  }

  /** The project's own file an import leads to, unless Node finds what it needs itself. */
  public resolve(
    specifier: string,
    importer: string,
    options: ProjectOptions,
  ): string | undefined {
    if (!SOURCE_FILE.test(importer) || importer.includes(INSTALLED_FOLDER)) {
      return undefined;
    }

    const fileName = ts.resolveModuleName(
      specifier,
      importer,
      options.byFile.get(importer) ?? options.first,
      ts.sys,
    ).resolvedModule?.resolvedFileName;

    return fileName !== undefined &&
      SOURCE_FILE.test(fileName) &&
      !fileName.includes(INSTALLED_FOLDER)
      ? fileName
      : undefined;
  }
}
