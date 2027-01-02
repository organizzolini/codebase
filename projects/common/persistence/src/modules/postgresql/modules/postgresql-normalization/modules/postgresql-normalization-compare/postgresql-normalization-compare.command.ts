import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { ComparisonDeliveryService } from "@codebase/processes";

import { PostgresqlNormalizationAnalysisService } from "../postgresql-normalization-analysis/postgresql-normalization-analysis.service";
import { POSTGRES_NORMALIZATION_NOTHING_CHANGED } from "../postgresql-normalization-comparison/postgresql-normalization-comparison.constants";

import { PostgresqlNormalizationCompareService } from "./postgresql-normalization-compare.service";

import type { PostgresqlNormalizationCompareOptions } from "./postgresql-normalization-compare.types";

/**
 * Reports the repeated facts that a branch's migrations add and remove. Findings never fail it; only an error does.
 */
@Command({
  description:
    "Report the repeated facts that are new and gone since a base ref, for the database project of the working directory. Changes nothing in the database",
  name: "postgresql-normalization-compare",
})
@Injectable()
export class PostgresqlNormalizationCompareCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly analysis: PostgresqlNormalizationAnalysisService,
    private readonly compareService: PostgresqlNormalizationCompareService,
    private readonly deliveries: ComparisonDeliveryService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(PostgresqlNormalizationCompareCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--base`, the ref the branch left. */
  @Option({
    description:
      "Compare with the point where the branch left this ref: origin's default branch, else main, by default",
    flags: "--base <ref>",
  })
  parseBase(value: string): string {
    return value;
  }

  /** Parses `--environment`, whose rows both schemas are tested on. */
  @Option({
    choices: ["production", "staging"],
    description:
      "Test both schemas on the rows of the project's production or staging database in the cluster, through the read-only login. Needs kubectl",
    flags: "--environment <environment>",
  })
  parseEnvironment(value: string): string {
    return value;
  }

  /** Parses `--head`, the ref compared in place of the working tree. */
  @Option({
    description: "Compare this ref instead of the working tree",
    flags: "--head <ref>",
  })
  parseHead(value: string): string {
    return value;
  }

  /** Parses `--output`, the file the report is written to. */
  @Option({
    description: "File to write the report to, in place of standard output",
    flags: "--output <path>",
  })
  parseOutput(value: string): string {
    return value;
  }

  /** Parses `--seed-command`, which fills the branch's container. */
  @Option({
    description:
      "A shell command that fills the branch's container with rows to test both schemas on. It gets the container's <PROJECT>_POSTGRES_* variables",
    flags: "--seed-command <command>",
  })
  parseSeedCommand(value: string): string {
    return value;
  }

  /**
   * Prints or writes what differs, opening a database only when a migration changed.
   * @throws When an option or database fails, the password masked.
   */
  async run(
    _passedParameters: string[],
    { base, head, output, ...plan }: PostgresqlNormalizationCompareOptions,
  ): Promise<void> {
    const destination = this.deliveries.readDestination({ output });
    const branch = this.compareService.open({ base, head });
    try {
      const migrations = this.compareService.listMigrations(branch);
      await this.deliveries.deliver({
        destination,
        markdown:
          migrations.length === 0
            ? ""
            : this.compareService.describe(
                await this.analysis.analyze({ ...plan, migrations }),
              ),
        nothingChanged: POSTGRES_NORMALIZATION_NOTHING_CHANGED,
      });
    } finally {
      this.compareService.close(branch);
    }
  }
}
