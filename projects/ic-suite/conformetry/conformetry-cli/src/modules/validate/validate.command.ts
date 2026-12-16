import { RunService, UnknownTemplateError } from "@conformetry/core";
import {
  ALL_TEMPLATES_SELECTION,
  ConfigurationService,
} from "@conformetry/input";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { CONFIGURATION_FLAG_SURFACE } from "../../conformetry-cli.constants.js";

import type { ValidateCommandOptions } from "./validate.types.js";
import type { EmptySelection, ValidatedRun } from "@conformetry/core";

/**
 * Validates instances against their conformetry templates.
 *
 * `--instances` and `--templates` each remove candidates from one side, so a run covers their intersection.
 *
 * `--templates` is asked for only at a terminal; otherwise every template runs.
 */
@Command({
  description:
    "Measure instances against their templates and report every difference",
  name: "validate",
})
@Injectable()
export class ValidateCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ValidateCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Reports a narrowing that matched nothing, rather than a clean run.
   *
   * An empty report would look like a pass.
   */
  private reportEmptySelection(selection: EmptySelection): void {
    process.stdout.write(selection.message);
    this.logger.info("🫙 Validated nothing", undefined, {
      tagScopedNames: selection.tagScopedNames,
      templateNames: selection.templateNames,
    });
  }

  /**
   * Writes the report to stdout and fails the run when anything fell short.
   *
   * The report is the product, so it skips the logger.
   */
  private reportResult(run: ValidatedRun): void {
    process.stdout.write(`${run.report}\n`);
    this.logger.info("👔 Validated conformetry instances", undefined, {
      count: run.checkedCount,
      failedCount: run.failedCount,
      unmatchedCount: run.unmatchedCount,
    });

    if (!run.ok) {
      process.exitCode = 1;
      this.logger.warn("⚠️ Rejected non-conforming instances", undefined, {
        failedCount: run.failedCount,
        unmatchedCount: run.unmatchedCount,
      });
      throw new Error(run.failureMessage);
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

  /** Parses the optional instance glob override. */
  @Option({
    description:
      "Comma-separated glob patterns to validate, overriding the configuration",
    flags: "--instances [globs]",
  })
  public parseInstances(value: string | undefined): string[] | undefined {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Parses the optional language filter. */
  @Option({
    description: "Comma-separated language names to run",
    flags: "--languages [languages]",
  })
  public parseLanguages(value: string | undefined): string[] | undefined {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /**
   * Parses the optional template filter.
   *
   * Comma-delimited like its `--instances` and `--languages` siblings, so all
   * three read the same way on a command line.
   */
  @Option({
    description: `Comma-separated template names to validate, or "${ALL_TEMPLATES_SELECTION}" for every one`,
    flags: "--templates [names]",
  })
  public parseTemplates(value: string | undefined): string[] | undefined {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Parses the optional run-level conformance threshold. */
  @Option({
    description:
      "Lowest conformance score an instance may have, from 0 to 1. Overridden by a generator's own threshold and by an instance group's",
    flags: "--threshold [ratio]",
  })
  public parseThreshold(value: string | undefined): number | undefined {
    return this.configurationService.parseThresholdOption(value);
  }

  /** Runs validation and reports every difference found. */
  public async run(
    _passedParameters: string[],
    options: ValidateCommandOptions,
  ): Promise<void> {
    this.logger.debug("🔍 Validating conformetry instances", undefined, {
      instanceFilter: options.instances,
    });

    const outcome = await this.runService
      .validate({
        configurationPath: options.config,
        instanceGlobs: options.instances,
        languageNames: options.languages,
        templateNames: options.templates,
        threshold: options.threshold,
        workingDirectory: process.cwd(),
      })
      .catch((error: unknown) => {
        if (error instanceof UnknownTemplateError) {
          this.logger.error("🚫 Rejected an unknown template", undefined, {
            template: error.templateName,
          });
        }

        throw error;
      });

    if (outcome.kind === "empty") {
      this.reportEmptySelection(outcome);

      return;
    }

    this.reportResult(outcome);
  }
}
