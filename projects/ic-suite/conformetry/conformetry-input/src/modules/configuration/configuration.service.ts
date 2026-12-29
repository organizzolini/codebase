import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  ConfigurationPathRequiredError,
  UnknownConfigurationFileTypeError,
} from "@conformetry/interface";
import { Injectable } from "@nestjs/common";
import { createJiti } from "jiti";
import { parse as parseJsonc } from "jsonc-parser";

import {
  conformetryConfigurationSchema,
  SUPPORTED_CONFIGURATION_EXTENSIONS,
} from "./configuration.constants";
import { InputPromptingService } from "./modules/input-prompting/input-prompting.service";
import { InputSchemaService } from "./modules/input-schema/input-schema.service";
import { InputService } from "./modules/input/input.service";

import type { ResolveGeneratorInputsArguments } from "./configuration.types";
import type {
  ConformetryConfiguration,
  ConformetryGeneratorInputDefinition,
} from "@conformetry/interface";

/**
 * The single entry point for configuration questions: load a config file, resolve generator inputs, and prompt for them.
 *
 * Callers inject this service and nothing else from this package. The collaborators are kept as separate classes so each one stays a single job.
 */
@Injectable()
export class ConfigurationService {
  // 🏗 Dependency Injection

  constructor(
    private readonly inputPromptingService: InputPromptingService,
    private readonly inputSchemaService: InputSchemaService,
    private readonly inputService: InputService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Loads a config module, choosing the reader by extension. */
  private async loadConfigurationModule(args: {
    configurationPath: string;
    extension: string;
  }): Promise<unknown> {
    if (args.extension === ".json" || args.extension === ".jsonc") {
      return this.loadJsonConfiguration(args);
    }

    const jiti = createJiti(fileURLToPath(import.meta.url));
    const importedModule: unknown = await jiti.import(args.configurationPath, {
      default: true,
    });

    if (typeof importedModule !== "object" || importedModule === null) {
      return importedModule;
    }

    const defaultExport = (importedModule as { default?: unknown }).default;

    return typeof defaultExport === "object" && defaultExport !== null
      ? defaultExport
      : importedModule;
  }

  /** Reads a JSON or JSONC config file. */
  private async loadJsonConfiguration(args: {
    configurationPath: string;
    extension: string;
  }): Promise<unknown> {
    const configurationContent = await readFile(args.configurationPath, "utf8");

    return args.extension === ".jsonc"
      ? parseJsonc(configurationContent)
      : JSON.parse(configurationContent);
  }

  // 🌎 Public Methods

  /** Splits a generator's inputs into required names, optional names, and plain fragments. */
  public describeInputs(
    inputs: Record<string, ConformetryGeneratorInputDefinition>,
  ): ReturnType<InputSchemaService["describeInputs"]> {
    return this.inputSchemaService.describeInputs(inputs);
  }

  /** Whether anybody is there to answer a question. */
  public isAtTerminal(): boolean {
    return this.inputPromptingService.isAtTerminal();
  }

  /**
   * Loads, validates, and normalizes a conformetry configuration file.
   *
   * Throws for an unsupported extension or a malformed registry, so a bad config fails loudly.
   */
  public async loadConformetryConfiguration(
    configurationPath: string,
  ): Promise<ConformetryConfiguration> {
    const resolvedPath = this.resolveConfigurationPath(configurationPath);
    const extension = path.extname(resolvedPath).toLowerCase();

    if (!SUPPORTED_CONFIGURATION_EXTENSIONS.has(extension)) {
      throw new UnknownConfigurationFileTypeError(resolvedPath);
    }

    const configurationModule = await this.loadConfigurationModule({
      configurationPath: resolvedPath,
      extension,
    });
    return conformetryConfigurationSchema.parse(configurationModule);
  }

  /** Splits a comma-delimited filter option into its values. */
  public parseCommaDelimitedOption(
    value: string | undefined,
  ): string[] | undefined {
    return this.inputService.parseCommaDelimitedOption(value);
  }

  /** Trims an optional string option, treating blank as absent. */
  public parseOptionalOption(value: string | undefined): string | undefined {
    return this.inputService.parseOptionalOption(value);
  }

  /** Parses a threshold option as a ratio from 0 to 1. */
  public parseThresholdOption(value: string | undefined): number | undefined {
    return this.inputService.parseThresholdOption(value);
  }

  /** Asks which single template to run, filtering as the caller types. */
  public async promptForTemplate(
    templates: Parameters<InputPromptingService["promptForTemplate"]>[0],
  ): Promise<string | undefined> {
    return this.inputPromptingService.promptForTemplate(templates);
  }

  /** Asks which templates to narrow a run to. */
  public async promptForTemplates(
    templates: Parameters<InputPromptingService["promptForTemplates"]>[0],
  ): Promise<string[] | undefined> {
    return this.inputPromptingService.promptForTemplates(templates);
  }

  /**
   * Returns the configuration path, or throws when it is absent or blank.
   *
   * `surface` names where the path was expected.
   */
  public requireConfigurationPath(
    value: string | undefined,
    surface: string,
  ): string {
    const trimmed = value?.trim();

    if (trimmed === undefined || trimmed === "") {
      throw new ConfigurationPathRequiredError(surface);
    }

    return trimmed;
  }

  /**
   * Resolves a config path against the cwd, never searching elsewhere.
   *
   * Public so hosts read the same file `loadConformetryConfiguration` does.
   */
  public resolveConfigurationPath(configurationPath: string): string {
    return path.resolve(configurationPath);
  }

  /** Resolves generator inputs from raw command-line arguments. */
  public async resolveGeneratorInputs(
    args: ResolveGeneratorInputsArguments,
  ): Promise<Record<string, string>> {
    return this.inputService.resolveGeneratorInputs(args);
  }
}
