import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { ComparisonDeliveryService } from "@codebase/processes";

import { NOTHING_CHANGED } from "./compare-normalization.constants";
import { CompareNormalizationService } from "./compare-normalization.service";

import type { CompareNormalizationOptions } from "./compare-normalization.types";

/**
 * CLI command that reports which repeated facts a branch adds to, or removes
 * from, the database projects it affects. Findings never fail it; only a
 * check that could not run does. Reads `NORMALIZATION_SCHEMA_ONLY` and
 * `RUNNER_TEMP`.
 */
@Command({
  description:
    "Report the normalization findings that are new and gone in the database projects a branch affects",
  name: "compare-normalization",
})
@Injectable()
export class CompareNormalizationCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly compareNormalizationService: CompareNormalizationService,
    private readonly comparisonDeliveryService: ComparisonDeliveryService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(CompareNormalizationCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses the ref the branch left. */
  @Option({
    description: "Check the projects affected since this ref",
    flags: "--base <ref>",
    required: true,
  })
  public parseBase(value: string): string {
    return value;
  }

  /** Parses the ref compared in place of the working tree. */
  @Option({
    description: "Compare this ref instead of the working tree",
    flags: "--head <ref>",
  })
  public parseHead(value: string): string {
    return value;
  }

  /** Parses the most characters the report may hold, read when it runs. */
  @Option({
    description: "Most characters the report may hold",
    flags: "--maximumCharacters <n>",
  })
  public parseMaximumCharacters(value: string): string {
    return value;
  }

  /** Parses the file the report is written to. */
  @Option({
    description: "File to write the report to, in place of standard output",
    flags: "--output <path>",
  })
  public parseOutput(value: string): string {
    return value;
  }

  /** Runs the checks, delivers the report, and sets the exit code. */
  public async run(
    _passedParameters: string[],
    { base, head, maximumCharacters, output }: CompareNormalizationOptions,
  ): Promise<void> {
    const destination = this.comparisonDeliveryService.readDestination({
      maximumCharacters,
      output,
    });
    const { exitCode, lines, markdown } =
      this.compareNormalizationService.compare({
        base,
        head,
        maximumCharacters: destination.maximumCharacters,
      });

    for (const line of lines) {
      console.info(line);
    }

    await this.comparisonDeliveryService.deliver({
      destination,
      markdown,
      nothingChanged: NOTHING_CHANGED,
    });

    process.exitCode = exitCode;
  }
}
