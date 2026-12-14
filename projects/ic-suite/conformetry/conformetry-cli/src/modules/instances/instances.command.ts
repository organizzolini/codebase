import { InstanceDiscoveryService } from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { InventoryService } from "@conformetry/output";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import {
  CONFIGURATION_FLAG_SURFACE,
  JSON_INDENT,
} from "../../conformetry-cli.constants.js";

import {
  NO_INSTANCES_MESSAGE,
  NO_MATCHES_MESSAGE,
} from "./instances.constants.js";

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
    private readonly instanceDiscoveryService: InstanceDiscoveryService,
    private readonly inventoryService: InventoryService,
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
    flags: "--templates [names]",
  })
  public parseTemplates(value: string | undefined): string[] | undefined {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Writes every instance found, filtered to the given templates. */
  public async run(
    _passedParameters: string[],
    options: InstancesCommandOptions,
  ): Promise<void> {
    this.logger.debug("📋 Listing conformetry instances", undefined, {
      templateFilter: options.templates,
    });

    const workingDirectory = process.cwd();
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        options.config,
      );
    const instances = this.inventoryService.shortenInstancePaths({
      instances: this.instanceDiscoveryService.resolveInventoriedInstances({
        configuration,
        ...(options.templates === undefined
          ? {}
          : { templateNames: options.templates }),
        workingDirectory,
      }),
      workingDirectory,
    });

    if (options.json === true) {
      console.info(JSON.stringify(instances, undefined, JSON_INDENT));
      return;
    }

    if (instances.length === 0) {
      console.info(
        options.templates === undefined
          ? NO_INSTANCES_MESSAGE
          : NO_MATCHES_MESSAGE,
      );
      return;
    }

    console.info(this.inventoryService.describeInstances(instances).join("\n"));
  }
}
