import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  ConfigurationFileNotFoundError,
  UnknownConfigurationFileTypeError,
} from "@codometer/interface";
import { Injectable } from "@nestjs/common";
import { createJiti } from "jiti";
import { parse as parseJsonc } from "jsonc-parser";

import { SUPPORTED_CONFIGURATION_EXTENSIONS } from "../../configuration.constants";

import type { LoadConfigurationArguments } from "../../configuration.types";
import type { LoadedConfigurationModule } from "./configuration-loader.types";

/**
 * Reads the codometer configuration file at a path.
 *
 * Parses JSON or JSONC by hand and everything else through `jiti`, returning an unvalidated object.
 * `ConfigurationService` validates and resolves it, so a file with no configuration is never mistaken for an empty one.
 */
@Injectable()
export class ConfigurationLoaderService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Loads a configuration module, choosing the reader by extension. */
  private async loadConfigurationModule(args: {
    configurationPath: string;
    extension: string;
    isFresh: boolean;
  }): Promise<unknown> {
    if (args.extension === ".json" || args.extension === ".jsonc") {
      return this.loadJsonConfiguration(args);
    }

    const jiti = createJiti(fileURLToPath(import.meta.url), {
      moduleCache: !args.isFresh,
    });

    // An import of JavaScript is Node's own, which never reads a file twice.
    return this.readDefaultExport(
      args.isFresh
        ? await jiti.evalModule(
            await readFile(args.configurationPath, "utf8"),
            {
              async: true,
              filename: args.configurationPath,
              forceTranspile: true,
            },
          )
        : await jiti.import(args.configurationPath, { default: true }),
    );
  }

  /** Reads a JSON or JSONC configuration file. */
  private async loadJsonConfiguration(args: {
    configurationPath: string;
    extension: string;
  }): Promise<unknown> {
    const configurationContent = await readFile(args.configurationPath, "utf8");

    return args.extension === ".jsonc"
      ? parseJsonc(configurationContent)
      : JSON.parse(configurationContent);
  }

  /**
   * Reads a module's export through either interop shape. Non-objects, functions included, become an empty object.
   */
  private readDefaultExport(importedModule: unknown): unknown {
    if (typeof importedModule !== "object" || importedModule === null) {
      return {};
    }

    const defaultExport = (importedModule as { default?: unknown }).default;

    return typeof defaultExport === "object" && defaultExport !== null
      ? defaultExport
      : importedModule;
  }

  /** Resolves a configuration path against the working directory alone. */
  private resolveConfigurationPath(configurationPath: string): string {
    const absolutePath = path.resolve(configurationPath);

    if (!existsSync(absolutePath)) {
      throw new ConfigurationFileNotFoundError(absolutePath);
    }

    return absolutePath;
  }

  // 🌎 Public Methods

  /**
   * Loads the configuration file at a required path, unvalidated; the caller validates it. Never searches or falls back to defaults.
   */
  async load(
    args: LoadConfigurationArguments,
  ): Promise<LoadedConfigurationModule> {
    const resolvedPath = this.resolveConfigurationPath(args.configurationPath);
    const extension = path.extname(resolvedPath).toLowerCase();

    if (!SUPPORTED_CONFIGURATION_EXTENSIONS.has(extension)) {
      throw new UnknownConfigurationFileTypeError(resolvedPath);
    }

    const configuration = await this.loadConfigurationModule({
      configurationPath: resolvedPath,
      extension,
      isFresh: args.isFresh ?? false,
    });

    return { configuration, path: resolvedPath };
  }
}
