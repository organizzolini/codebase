import nodeModule from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { Injectable } from "@nestjs/common";

import { TYPESCRIPT_SOURCE } from "../../typescript.constants";

import { InertFactoriesService } from "./modules/inert-factories/inert-factories.service";
import { TypescriptCompilerService } from "./modules/typescript-compiler/typescript-compiler.service";
import {
  describeExit,
  describeStart,
  MODULE_NOT_FOUND,
  PROGRAM_QUERY,
  ProjectLoadError,
  START_LISTENER,
  UnsupportedNodeError,
} from "./typescript-loader.constants";

import type {
  ImportFile,
  ProjectOptions,
  TypescriptProject,
} from "../../typescript.types";
import type { OnRejection } from "./modules/inert-factories/inert-factories.types";
import type {
  ImportedSpecifier,
  ImportProgress,
  LoadedFile,
  LoadingProject,
} from "./typescript-loader.types";
import type {
  LoadFnOutput as LoadFunctionOutput,
  LoadHookContext,
  ModuleHooks,
  ResolveFnOutput as ResolveFunctionOutput,
} from "node:module";

/**
 * Imports a project's files as Node cannot: with decorators, their metadata, path aliases and
 * extensionless imports, and without starting an application. The hooks are there while one project
 * is loaded, so nothing else in the process is compiled by them.
 */
@Injectable()
export class TypescriptLoaderService {
  // 🏗 Dependency Injection

  constructor(
    private readonly inertFactoriesService: InertFactoriesService,
    private readonly typescriptCompilerService: TypescriptCompilerService,
  ) {}

  // 🔐 Private Fields

  /** The ES modules of every finished import, which a program leaves as they are. */
  private readonly finished = new Set<string>();

  /** The ES modules compiled for the import under way. */
  private readonly linking = new Set<string>();

  /** How many imports were given a listener, each of which Node must run anew. */
  private listenerCount = 0;

  /** What a program compiled each file to, for those that could not be linked without. */
  private readonly programFiles = new Map<string, string>();

  /** How far the import under way has come. */
  private progress: ImportProgress = { hasLoaded: false, hasStarted: false };

  /** What a program compiled each file to that running code imports, whose URL stays the same. */
  private readonly requiredFiles = new Map<string, string>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Compiles one ES module: as a program at once where importing it again would run code twice. */
  private compileModule(fileName: string, options: ProjectOptions): string {
    if (this.progress.hasStarted && !this.requiredFiles.has(fileName)) {
      const compiled = this.typescriptCompilerService.compileProgram(
        [fileName],
        options,
      );

      for (const [compiledName, source] of compiled) {
        this.requiredFiles.set(compiledName, source);
      }
    }

    return (
      this.requiredFiles.get(fileName) ??
      this.typescriptCompilerService.compile(fileName, options)
    );
  }

  /** The project's own file an import leads to, if any. */
  private findOwn({
    importerUrl,
    options,
    specifier,
  }: ImportedSpecifier): string | undefined {
    const importer = this.readFileName(importerUrl);

    return importer === undefined
      ? undefined
      : this.typescriptCompilerService.resolve(specifier, importer, options);
  }

  /**
   * Imports one file. ES modules that import a type as if it were a value cannot be linked, so they
   * are compiled again as a program, which drops it, unless anything has run by then.
   */
  private async importFile(
    fileName: string,
    loading: LoadingProject,
  ): Promise<LoadedFile> {
    let loaded: LoadedFile;
    // Told from the project's folder, so that a report reads the same everywhere.
    loading.fileName = path
      .relative(loading.absoluteRoot, fileName)
      .replaceAll("\\", "/");
    this.linking.clear();
    this.progress = { hasLoaded: false, hasStarted: false };

    try {
      // A CommonJS host turns `import()` into `require()`, which takes no file URL;
      // only Windows needs one for a native import.
      loaded = await this.importOnce(
        process.platform === "win32" || this.programFiles.has(fileName)
          ? this.toUrl(fileName)
          : fileName,
      );
    } catch (error) {
      if (!this.isLinkFailure(error)) throw error;

      const compiled = this.typescriptCompilerService.compileProgram(
        [...this.linking],
        loading.options,
      );

      for (const [compiledName, source] of compiled) {
        if (!this.finished.has(compiledName)) {
          this.programFiles.set(compiledName, source);
        }
      }

      // Node keeps the failure of the URL it was given before.
      loaded = await this.importOnce(
        `${pathToFileURL(fileName).href}${PROGRAM_QUERY}`,
      );
    } finally {
      loading.waiting.clear();
    }

    loading.fileName = undefined;

    return loaded;
  }

  /** Imports one path or URL as it is compiled now. */
  private async importOnce(specifier: string): Promise<LoadedFile> {
    const loaded = (await import(specifier)) as LoadedFile;

    for (const linked of this.linking) this.finished.add(linked);

    // Node gives all that a compiled CommonJS file exports as its default.
    return loaded.default?.["__esModule"] === true ? loaded.default : loaded;
  }

  /** Whether an import failed before any of its code ran, which can fail in the same way. */
  private isLinkFailure(error: unknown): boolean {
    return (
      !this.progress.hasStarted &&
      this.linking.size > 0 &&
      (error instanceof SyntaxError ||
        (error instanceof Error &&
          "code" in error &&
          error.code === MODULE_NOT_FOUND))
    );
  }

  /** Compiles one file into what the importing side takes. */
  private loadSource(
    fileName: string,
    { conditions }: LoadHookContext,
    options: ProjectOptions,
  ): LoadFunctionOutput {
    const isModule = this.typescriptCompilerService.isModule(fileName);
    if (isModule) this.linking.add(fileName);

    // Several versions of Node.js run no hook for what a CommonJS file requires
    // once it is imported, so it is required, and its exports handed on.
    if (!isModule && ![...conditions].includes("require")) {
      return {
        format: "module",
        shortCircuit: true,
        source: this.wrapCommonjs(fileName),
      };
    }

    return {
      format: isModule ? "module" : "commonjs",
      shortCircuit: true,
      source:
        this.programFiles.get(fileName) ??
        (isModule
          ? this.compileModule(fileName, options)
          : this.typescriptCompilerService.compile(fileName, options)),
    };
  }

  /** Has the first module of an import tell when its code starts to run. */
  private markStart(loaded: LoadFunctionOutput): LoadFunctionOutput {
    if (this.progress.hasLoaded) return loaded;

    this.progress.hasLoaded = true;

    // Any other kind of module is run as it is loaded.
    if (loaded.format !== "module") {
      this.progress.hasStarted = true;

      return loaded;
    }

    this.listenerCount += 1;
    const source =
      typeof loaded.source === "string"
        ? loaded.source
        : new TextDecoder().decode(loaded.source);

    return {
      ...loaded,
      source: `${describeStart(this.listenerCount)}${source.replace(/^#!/u, "//")}`,
    };
  }

  /** The local file a URL names, if it names one. */
  private readFileName(url: string | undefined): string | undefined {
    return url?.startsWith("file:") === true ? fileURLToPath(url) : undefined;
  }

  /** Compiles and finds a project's files for the whole process, until it is deregistered. */
  private registerHooks(options: ProjectOptions): ModuleHooks {
    const { registerHooks } = nodeModule as Partial<typeof nodeModule>;

    if (registerHooks === undefined) {
      throw new UnsupportedNodeError(process.version);
    }

    return registerHooks({
      load: (url, context, nextLoad) => {
        const fileName = this.readFileName(url);

        return this.markStart(
          fileName !== undefined &&
            this.typescriptCompilerService.isCompiled(fileName)
            ? this.loadSource(fileName, context, options)
            : nextLoad(url, context),
        );
      },
      resolve: (specifier, context, nextResolve) => {
        const resolved = this.resolveImport(
          () => nextResolve(specifier, context),
          { importerUrl: context.parentURL, options, specifier },
        );
        const fileName = this.readFileName(resolved.url);

        if (fileName !== undefined) {
          this.inertFactoriesService.replace(specifier, fileName);
        }

        return resolved;
      },
    });
  }

  /**
   * Where an import leads: to a project's own TypeScript, to what Node finds, or else to the
   * project's own JavaScript, whose extension an import may leave out.
   */
  private resolveImport(
    resolve: () => ResolveFunctionOutput,
    imported: ImportedSpecifier,
  ): ResolveFunctionOutput {
    const own = this.findOwn(imported);

    if (own !== undefined && TYPESCRIPT_SOURCE.test(own)) {
      return { shortCircuit: true, url: this.toUrl(own) };
    }

    try {
      const found = resolve();
      const fileName = this.readFileName(found.url);

      return fileName !== undefined && this.programFiles.has(fileName)
        ? { ...found, url: this.toUrl(fileName) }
        : found;
    } catch (error) {
      if (own === undefined) throw error;

      return { shortCircuit: true, url: this.toUrl(own) };
    }
  }

  /** Reads a project's options, and has its files compiled under them. */
  private async startLoading(
    project: TypescriptProject,
    onRejection: OnRejection,
  ): Promise<{
    readonly hooks: ModuleHooks;
    readonly loading: LoadingProject;
  }> {
    const options = this.typescriptCompilerService.readOptions(project);

    await this.inertFactoriesService.prepare(project.absoluteRoot);
    Reflect.set(globalThis, START_LISTENER, () => {
      this.progress.hasStarted = true;
    });

    return {
      hooks: this.registerHooks(options),
      loading: {
        absoluteRoot: project.absoluteRoot,
        fileName: undefined,
        onRejection,
        options,
        projectName: project.name,
        waiting: new Set(),
      },
    };
  }

  /** The URL a file is imported by, which differs once a program has compiled it. */
  private toUrl(fileName: string): string {
    const query = this.programFiles.has(fileName) ? PROGRAM_QUERY : "";

    return `${pathToFileURL(fileName).href}${query}`;
  }

  /** An ES module that requires a CommonJS file, and exports what that does. */
  private wrapCommonjs(fileName: string): string {
    const file = JSON.stringify(fileName);
    const { progress } = this;
    const { hasStarted } = progress;
    // It runs here, and again when it is required again, unless it finishes.
    progress.hasStarted = true;
    const loaded = nodeModule.createRequire(fileName)(fileName) as unknown;
    progress.hasStarted = hasStarted;
    const names = Object.keys(loaded ?? {}).filter(
      (name) => name !== "default" && name !== "__esModule",
    );

    return [
      'import { createRequire } from "node:module";',
      `const loaded = createRequire(${file})(${file});`,
      "export default loaded;",
      ...names.map(
        (name, index) =>
          `const export${String(index)} = loaded[${JSON.stringify(name)}];\nexport { export${String(index)} as ${JSON.stringify(name)} };`,
      ),
    ].join("\n");
  }

  // 🌎 Public Methods

  /**
   * Runs what imports a project's files and builds its container, compiling each file under the
   * project's compiler options. A failure names the project and the file, and a rejection that
   * nothing in the project handles is told of.
   */
  public async loadProject<Result>(
    project: TypescriptProject,
    action: (importFile: ImportFile) => Promise<Result>,
    onRejection: OnRejection,
  ): Promise<Result> {
    const { hooks, loading } = await this.startLoading(project, onRejection);
    // The project's code may end the process, which must never pass for a success.
    const reportExit = (): void => {
      process.stderr.write(describeExit(loading));
      process.exitCode = 1;
    };
    process.on("exit", reportExit);

    try {
      return await this.inertFactoriesService.run(loading, async () =>
        action(async (fileName) => this.importFile(fileName, loading)),
      );
    } catch (error) {
      throw new ProjectLoadError({ ...loading, error });
    } finally {
      process.off("exit", reportExit);
      hooks.deregister();
    }
  }
}
