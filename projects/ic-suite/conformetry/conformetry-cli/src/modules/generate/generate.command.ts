import { existsSync, readdirSync, statSync } from "node:fs";

import { ParentService, RunService } from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import {
  CONFIGURATION_FLAG_SURFACE,
  reportRejection,
} from "../../conformetry-cli.constants.js";

import type { GenerateCommandOptions } from "./generate.types";
import type { RunRejection } from "@conformetry/core";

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
    private readonly parentService: ParentService,
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(GenerateCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The folder beneath the unit `--parent` names, or why none could be settled.
   *
   * `--directory` is the scope root to search, as the Nx generator searches its scoped directory. A missing scope root reads as empty, so the refusal names it.
   */
  private resolveParentDirectory(args: {
    parent: string;
    scopeRoot: string;
  }): RunRejection | string {
    try {
      return this.parentService.resolveParentDirectory({
        parent: args.parent,
        reader: {
          children: (folder) => {
            return existsSync(folder) ? readdirSync(folder) : [];
          },
          isFile: (entry) => statSync(entry).isFile(),
        },
        scopeRoot: args.scopeRoot,
      });
    } catch (error) {
      return {
        kind: "command-line",
        reasons: [error instanceof Error ? error.message : String(error)],
      };
    }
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

  /** Parses the unit a new one is nested under, found beneath `--directory`. */
  @Option({
    description:
      "Existing unit under --directory to nest the new one in, such as a component or hook",
    flags: "--parent [name]",
  })
  public parseParent(value: string | undefined): string | undefined {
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

  /** Resolves the template's inputs and writes its files, or reports why it was refused. */
  public async run(
    passedParameters: string[],
    options: GenerateCommandOptions,
  ): Promise<void> {
    const directory =
      options.parent === undefined || options.directory === undefined
        ? options.directory
        : this.resolveParentDirectory({
            parent: options.parent,
            scopeRoot: options.directory,
          });

    if (typeof directory === "object") {
      reportRejection(this.logger, directory);

      return;
    }

    const outcome = await this.runService.generate({
      configurationPath: options.config,
      directory,
      rawArguments: [...passedParameters, ...process.argv.slice(2)],
      template: options.template,
      workingDirectory: process.cwd(),
    });

    if (outcome.kind === "rejected") {
      reportRejection(this.logger, outcome.rejection);

      return;
    }

    this.logger.debug("🏗 Generating a conformetry instance", undefined, {
      template: outcome.templateName,
    });
    // The file list is what the caller asked for, so it goes to stdout; the
    // log line carries the same facts as data a telemetry backend can group.
    process.stdout.write(
      `${outcome.generatedFilePaths.map((filePath) => `  ${filePath}`).join("\n")}\n`,
    );
    this.logger.info("✨ Generated instance files", undefined, {
      count: outcome.generatedFilePaths.length,
      outputDirectoryPath: outcome.outputDirectoryPath,
    });
  }
}
