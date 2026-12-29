import { RunService } from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import {
  CONFIGURATION_FLAG_SURFACE,
  reportRejection,
} from "../../conformetry-cli.constants.js";

import type { TemplatesCommandOptions } from "./templates.types.js";

/**
 * Names every template the configuration declares, and which instances each
 * explains.
 *
 * With `--instances` it answers the other direction — which templates explain a
 * given path. That is one command rather than two because a path can belong to
 * several templates at once: nothing records where an instance came from, so
 * attribution is inferred from file overlap and ties are real.
 *
 * Output goes to standard output rather than through the logger, which asserts
 * every message opens with an emoji and a verb — right for a log line, wrong
 * for a listing.
 */
@Command({
  description:
    "Name the templates the configuration declares, or which ones explain a path",
  name: "templates",
})
@Injectable()
export class TemplatesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(TemplatesCommand.name);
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

  /** Parses the optional instance filter. */
  @Option({
    description:
      "Comma-separated paths or globs; report only the templates that explain them",
    flags: "--instances <globs>",
  })
  public parseInstances(value: string): string[] {
    return this.configurationService.parseCommaDelimitedOption({
      optionName: "--instances",
      value,
    });
  }

  /** Selects the machine-readable listing. */
  @Option({
    description: "Write the listing as JSON",
    flags: "--json",
  })
  public parseJson(): boolean {
    return true;
  }

  /** Writes every declared template, filtered to the given instances. */
  public async run(
    _passedParameters: string[],
    options: TemplatesCommandOptions,
  ): Promise<void> {
    this.logger.debug("📋 Listing conformetry templates", undefined, {
      instanceFilter: options.instances,
    });

    const listing = await this.runService.listTemplates({
      configurationPath: options.config,
      instancePatterns: options.instances,
      json: options.json,
      workingDirectory: process.cwd(),
    });

    if (typeof listing === "string") {
      console.info(listing);
    } else {
      reportRejection(this.logger, listing.rejection);
    }
  }
}
