import path from "node:path";

import { ConfigurationListingService } from "@codometer/core";
import { ConfigurationService as CodometerConfigurationService } from "@codometer/input";
import { RenderConfigurationService } from "@codometer/output";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import {
  CONFIGURATION_FORMATS,
  DEFAULT_CONFIGURATION_FORMAT,
} from "./configuration.constants";

import type { ConfigurationCommandOptions } from "./configuration.types";

/**
 * CLI entry point for listing a repository's configuration. Reads configuration only, never measurement: no build is needed and no limit is evaluated, so the limits can be read together without waiting on builds.
 */
@Command({
  description: "List the codometer configuration found beneath a directory",
  name: "configuration",
})
@Injectable()
export class ConfigurationCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly codometerConfigurationService: CodometerConfigurationService,
    private readonly configurationService: ConfigurationListingService,
    private readonly renderConfigurationService: RenderConfigurationService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ConfigurationCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Parse the required configuration file answering for the walk root.
   *
   * The exclusions the walk uses come from this file; nothing is searched for.
   */
  @Option({
    description:
      "Path to the configuration file answering for the directory being listed (required)",
    flags: "--config <config>",
    required: true,
  })
  public parseConfig(value: string): string {
    return value;
  }

  /** Parse the directory to look for configuration files beneath. */
  @Option({
    description: "Directory to look for configuration files beneath",
    flags: "-d, --directory [directory]",
  })
  public parseDirectory(value: unknown): string {
    return this.codometerConfigurationService.parseDirectoryOption(value);
  }

  /** Parse the output format the listing is rendered in. */
  @Option({
    description: `Output format, one of ${CONFIGURATION_FORMATS.join(", ")}`,
    flags: "-f, --format [format]",
  })
  public parseFormat(value: unknown): string {
    return this.codometerConfigurationService.parseDefaultedOption(
      value,
      DEFAULT_CONFIGURATION_FORMAT,
    );
  }

  /** Parse whether to list only the limits. */
  @Option({
    description: "List only the configured limits",
    flags: "--limits",
  })
  public parseLimits(): boolean {
    return true;
  }

  /**
   * Lists the configuration beneath the directory to standard output, since the listing is read or piped, not a report.
   */
  async run(
    _passedParameters: string[],
    options: ConfigurationCommandOptions = {},
  ): Promise<void> {
    const format = options.format ?? DEFAULT_CONFIGURATION_FORMAT;

    if (!(CONFIGURATION_FORMATS as readonly string[]).includes(format)) {
      throw new Error(
        `--format does not accept "${format}". It takes one of ${CONFIGURATION_FORMATS.join(" and ")}.`,
      );
    }

    const configurationPath =
      this.codometerConfigurationService.requireConfigurationPath(
        options.config,
        "--config",
      );

    const workingDirectory = path.resolve(options.directory ?? process.cwd());
    const { described, rootError } =
      await this.configurationService.describeConfigurations({
        configurationPath,
        workingDirectory,
      });

    this.logger.info("🔧 Listed the codometer configuration", undefined, {
      configurationCount: described.length,
      unreadableCount: described.filter((entry) => entry.error !== undefined)
        .length,
    });

    // The listing survives a walk root nothing answers for, but the run does
    // not pass: a zero exit code would say the repository's configuration was
    // read when the exclusions it declares were never consulted.
    if (rootError !== undefined) {
      this.logger.error(
        "🔧 Found no configuration answering for the walk root",
        undefined,
        { reason: rootError },
      );
      process.exitCode = 1;
    }

    const document = this.renderConfigurationService.render({
      described,
      format,
      limitRows: this.renderConfigurationService.toLimitRows(described),
      limitsOnly: options.limits === true,
      rootError,
    });

    process.stdout.write(`${document}\n`);
  }
}
