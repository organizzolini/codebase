import {
  MissingDirectoryError,
  RemovedGeneratorOptionError,
  RunService,
  UnknownTemplateError,
} from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { InputError } from "@conformetry/interface";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { CONFIGURATION_FLAG_SURFACE } from "../../conformetry-cli.constants.js";

import type { GenerateCommandOptions } from "./generate.types";

/**
 * Renders a conformetry template into a directory.
 *
 * Unknown options pass through, since a template's parameters are known only once it is chosen.
 * `--template` is used rather than `--name`, because most templates take a `name` parameter.
 */
@Command({
  allowUnknownOptions: true,
  description: "Render a template into a new instance",
  name: "generate",
})
@Injectable()
export class GenerateCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(GenerateCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Resolves the template's inputs and writes its files. */
  private async generate(
    passedParameters: readonly string[],
    options: GenerateCommandOptions,
  ): Promise<void> {
    const result = await this.runService.generate({
      configurationPath: options.config,
      directory: options.directory,
      rawArguments: [...passedParameters, ...process.argv.slice(2)],
      template: options.template,
      workingDirectory: process.cwd(),
    });

    this.logger.debug("🏗 Generating a conformetry instance", undefined, {
      template: result.templateName,
    });
    // The file list is what the caller asked for, so it goes to stdout; the
    // log line carries the same facts as data a telemetry backend can group.
    process.stdout.write(
      `${result.generatedFilePaths.map((filePath) => `  ${filePath}`).join("\n")}\n`,
    );
    this.logger.info("✨ Generated instance files", undefined, {
      count: result.generatedFilePaths.length,
      outputDirectoryPath: result.outputDirectoryPath,
    });
  }

  /** Logs a refusal the run raised, so the reader sees what was rejected. */
  private logRejection(error: unknown): void {
    if (error instanceof UnknownTemplateError) {
      this.logger.error("🚫 Rejected an unknown template", undefined, {
        template: error.templateName,
      });
    } else if (error instanceof MissingDirectoryError) {
      this.logger.error("🚫 Rejected a run with no directory", undefined, {
        template: error.generatorName,
      });
    } else if (error instanceof RemovedGeneratorOptionError) {
      this.logger.error("🚫 Rejected a removed option", undefined, {
        option: "--generator",
      });
    }
  }

  /**
   * Logs a refused command line and fails the run, rather than crashing on it.
   */
  private rejectCommandLine(error: Error): void {
    this.logger.error("🚫 Rejected the command line", undefined, {
      reason: error.message,
    });
    process.exitCode = 1;
  }

  // 🌎 Public Methods

  /** Parses the required configuration path. */
  @Option({
    description: "Path to the conformetry configuration file",
    flags: "--config <path>",
    required: true,
  })
  public parseConfig(value: string | undefined): string {
    return this.configurationService.requireConfigurationPath(
      value,
      CONFIGURATION_FLAG_SURFACE,
    );
  }

  /** Parses the output directory override. */
  @Option({
    description: "Directory to write generated files into",
    flags: "--directory [path]",
  })
  public parseDirectory(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /**
   * Parses the name of the template to render.
   *
   * Optional, so a bare `generate` reaches the picker.
   */
  @Option({
    description: "Name of the template to render",
    flags: "--template [name]",
  })
  public parseTemplate(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /**
   * Renders the template, reporting a refused command line as one.
   *
   * Only an `InputError` is caught; other failures keep their stack.
   */
  public async run(
    passedParameters: string[],
    options: GenerateCommandOptions,
  ): Promise<void> {
    try {
      await this.generate(passedParameters, options);
    } catch (error) {
      this.logRejection(error);

      if (
        !(error instanceof InputError) &&
        !(error instanceof MissingDirectoryError)
      ) {
        throw error;
      }

      this.rejectCommandLine(error);
    }
  }
}
