import { readFileSync } from "node:fs";
import nodeModule from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import {
  INSTALLED_FOLDER,
  LOADED_COMPILER_OPTIONS,
  NODE_COMPILER_OPTIONS,
  TYPESCRIPT_SOURCE,
} from "./typescript-loader.constants";

import type {
  ImportFileArguments,
  LoadedFile,
} from "./typescript-loader.types";
import type {
  LoadFnOutput as LoadFunctionOutput,
  ModuleHooks,
} from "node:module";

/**
 * Imports a project's TypeScript as Node cannot: with decorators, their metadata, path aliases and
 * extensionless imports. The hooks are there for one import only, so nothing else in the process
 * is compiled by them.
 */
@Injectable()
export class TypescriptLoaderService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  /** Each configuration's compiler options, read once. */
  private readonly optionsByPath = new Map<string, ts.CompilerOptions>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Compiles one file into the kind of module its package says it is. */
  private compile(
    url: string,
    options: ts.CompilerOptions,
  ): LoadFunctionOutput {
    const fileName = fileURLToPath(url);
    // By its extension, or by its package, as Node tells them apart.
    const isModule =
      ts.getImpliedNodeFormatForFile(
        fileName,
        undefined,
        ts.sys,
        NODE_COMPILER_OPTIONS,
      ) === ts.ModuleKind.ESNext;
    const { outputText } = ts.transpileModule(readFileSync(fileName, "utf8"), {
      compilerOptions: {
        ...options,
        module: isModule ? ts.ModuleKind.ESNext : ts.ModuleKind.CommonJS,
        // Kept in CommonJS, `import` would not compile to `require`.
        verbatimModuleSyntax: isModule && options.verbatimModuleSyntax === true,
      },
      fileName,
    });

    return {
      format: isModule ? "module" : "commonjs",
      shortCircuit: true,
      source: outputText,
    };
  }

  /** The TypeScript file an import leads to, unless Node finds what it needs itself. */
  private findSource(
    specifier: string,
    importer: string | undefined,
    options: ts.CompilerOptions,
  ): string | undefined {
    if (importer === undefined || !TYPESCRIPT_SOURCE.test(importer)) {
      return undefined;
    }

    const fileName = ts.resolveModuleName(
      specifier,
      fileURLToPath(importer),
      options,
      ts.sys,
    ).resolvedModule?.resolvedFileName;

    return fileName === undefined ||
      !TYPESCRIPT_SOURCE.test(fileName) ||
      fileName.includes(INSTALLED_FOLDER)
      ? undefined
      : pathToFileURL(fileName).href;
  }

  /** A configuration's compiler options, its `extends` chain followed; none for a missing file. */
  private readOptions(tsconfigPath: string): ts.CompilerOptions {
    const read = this.optionsByPath.get(tsconfigPath) ?? {
      ...ts.getParsedCommandLineOfConfigFile(
        tsconfigPath,
        {},
        {
          ...ts.sys,
          onUnRecoverableConfigFileDiagnostic: () => {},
        },
      )?.options,
      ...LOADED_COMPILER_OPTIONS,
    };
    this.optionsByPath.set(tsconfigPath, read);

    return read;
  }

  /** Compiles and finds TypeScript for the whole process, until it is deregistered. */
  private registerHooks(options: ts.CompilerOptions): ModuleHooks {
    return nodeModule.registerHooks({
      load: (url, context, nextLoad) =>
        TYPESCRIPT_SOURCE.test(url)
          ? this.compile(url, options)
          : nextLoad(url, context),
      resolve: (specifier, context, nextResolve) => {
        const url = this.findSource(specifier, context.parentURL, options);

        return url === undefined
          ? nextResolve(specifier, context)
          : { shortCircuit: true, url };
      },
    });
  }

  // 🌎 Public Methods

  /**
   * Imports one file, and every TypeScript file it leads to, under its project's compiler options.
   */
  public async importFile(
    args: ImportFileArguments,
  ): Promise<Record<string, unknown>> {
    const hooks = this.registerHooks(this.readOptions(args.tsconfigPath));

    try {
      // A CommonJS host turns `import()` into `require()`, which takes no file URL;
      // only Windows needs one for a native import.
      const loaded = (await import(
        process.platform === "win32"
          ? pathToFileURL(args.fileName).href
          : args.fileName
      )) as LoadedFile;

      // Node gives all that a compiled CommonJS file exports as its default.
      return loaded.default?.["__esModule"] === true ? loaded.default : loaded;
    } finally {
      hooks.deregister();
    }
  }
}
