import { RunService } from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import {
  CONFIGURATION_FLAG_SURFACE,
  reportRejection,
} from "../../conformetry-cli.constants.js";

import type { InstancesCommandOptions } from "./instances.types.js";

/**
 * Lists every instance the configured globs find, with the templates that explain each one.
 *
 * Each printed path works as the `--instances` argument to the templates command.
 * Output goes to stdout rather than the logger, whose messages must open with an emoji and a verb.
 */
@Command({
  description:
    "List the generated code the configuration finds, and what explains it",
  name: "instances",
})
@Injectable()
export class InstancesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(InstancesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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

  /** Selects the machine-readable listing. */
  @Option({
    description: "Write the listing as JSON",
    flags: "--json",
  })
  public parseJson(): boolean {
    return true;
  }

  /** Parses the optional template filter. */
  @Option({
    description:
      "Comma-separated template names; report only the instances they explain",
    flags: "--templates <names>",
  })
  public parseTemplates(value: string): string[] {
    return this.configurationService.parseCommaDelimitedOption({
      optionName: "--templates",
      value,
    });
  }

  /** Writes every instance found, filtered to the given templates. */
  public async run(
    _passedParameters: string[],
    options: InstancesCommandOptions,
  ): Promise<void> {
    this.logger.debug("📋 Listing conformetry instances", undefined, {
      templateFilter: options.templates,
    });

    const listing = await this.runService.listInstances({
      configurationPath: options.config,
      json: options.json,
      templateNames: options.templates,
      workingDirectory: process.cwd(),
    });

    if (typeof listing === "string") {
      console.info(listing);
    } else {
      reportRejection(this.logger, listing.rejection);
    }
  }
}
