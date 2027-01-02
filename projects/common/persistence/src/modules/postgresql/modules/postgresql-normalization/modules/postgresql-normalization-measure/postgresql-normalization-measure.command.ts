import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { PostgresqlNormalizationOptionsError } from "../../postgresql-normalization.constants";
import { PostgresqlNormalizationAnalysisService } from "../postgresql-normalization-analysis/postgresql-normalization-analysis.service";
import { POSTGRES_NORMALIZATION_NOTHING_CHANGED } from "../postgresql-normalization-comparison/postgresql-normalization-comparison.constants";
import { PostgresqlNormalizationComparisonService } from "../postgresql-normalization-comparison/postgresql-normalization-comparison.service";
import { PostgresqlNormalizationReportService } from "../postgresql-normalization-report/postgresql-normalization-report.service";

import {
  POSTGRES_NORMALIZATION_RECORD,
  POSTGRESQL_NORMALIZATION_MEASURE_SCHEMA,
} from "./postgresql-normalization-measure.constants";

import type { PostgresqlNormalizationMeasureOptions } from "./postgresql-normalization-measure.types";

/**
 * Reports where the tables of a database repeat facts: what is new or gone since the recorded report, or all of it. Findings never fail it; only an error does.
 */
@Command({
  description:
    "Report how far a database is normalized: each table's normal form, its repeated cells, and the facts behind them. Changes nothing in the database",
  name: "postgresql-normalization-measure",
})
@Injectable()
export class PostgresqlNormalizationMeasureCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly analysis: PostgresqlNormalizationAnalysisService,
    private readonly comparisons: PostgresqlNormalizationComparisonService,
    private readonly reports: PostgresqlNormalizationReportService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(PostgresqlNormalizationMeasureCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The facts that are new or gone since the recorded report. */
  private compareRecord(after: string, project: string | undefined): string {
    const target = path.resolve(POSTGRES_NORMALIZATION_RECORD);
    const isRecorded = fs.existsSync(target);
    if (!isRecorded) {
      process.stderr.write(
        `🔍 No report is recorded in ${POSTGRES_NORMALIZATION_RECORD} yet, so every fact is new\n`,
      );
    }

    return this.comparisons.compare({
      after,
      before: isRecorded ? fs.readFileSync(target, "utf8") : "",
      project,
    });
  }

  /**
   * Checks the options before anything connects.
   * @throws PostgresqlNormalizationOptionsError.
   */
  private parse(
    options: PostgresqlNormalizationMeasureOptions,
  ): ReturnType<typeof POSTGRESQL_NORMALIZATION_MEASURE_SCHEMA.parse> {
    const { data, error } =
      POSTGRESQL_NORMALIZATION_MEASURE_SCHEMA.safeParse(options);
    if (error) {
      throw new PostgresqlNormalizationOptionsError(
        error.issues.map(({ message }) => message).join("; "),
      );
    }
    const file = data.write ? POSTGRES_NORMALIZATION_RECORD : data.output;
    if (
      file !== undefined &&
      !fs.existsSync(path.resolve(path.dirname(file)))
    ) {
      throw new PostgresqlNormalizationOptionsError(
        `cannot write ${file}: there is no folder ${path.dirname(file)}`,
      );
    }

    return data;
  }

  /** Writes a file, unless it is up to date, and says so. */
  private writeFile(file: string, contents: string): void {
    const target = path.resolve(file);
    if (fs.existsSync(target) && fs.readFileSync(target, "utf8") === contents) {
      process.stderr.write(`📝 ${file} is up to date\n`);
      return;
    }
    fs.writeFileSync(target, contents);
    process.stderr.write(`📝 Wrote ${file}\n`);
  }

  // 🌎 Public Methods

  /** Parses the boolean `--check` flag. */
  @Option({
    description:
      "Print the facts that are new or gone since documentation/normalization.md was recorded, and succeed whatever they are. The default",
    flags: "--check",
  })
  parseCheck(): boolean {
    return true;
  }

  /** Parses `--environment`, whose rows the project's schema is tested on. */
  @Option({
    description:
      "Test the project's schema on the rows of its production or staging database in the cluster, through the read-only login. Needs kubectl",
    flags: "--environment <environment>",
  })
  parseEnvironment(value: string): string {
    return value;
  }

  /** Parses `--format`, which the whole report is given in. */
  @Option({
    description:
      "Give the whole report instead, as markdown or json; markdown by default",
    flags: "--format <format>",
  })
  parseFormat(value: string): string {
    return value;
  }

  /** Parses `--output`, the file of the whole report. */
  @Option({
    description:
      "Give the whole report instead, in this file and not on standard output",
    flags: "--output <path>",
  })
  parseOutput(value: string): string {
    return value;
  }

  /** Parses `--seed-command`, which fills the project's container. */
  @Option({
    description:
      "A shell command that fills the project's container with rows to test. It gets the container's <PROJECT>_POSTGRES_* variables",
    flags: "--seed-command <command>",
  })
  parseSeedCommand(value: string): string {
    return value;
  }

  /** Parses `--source-uri`, a database to read instead of a project. */
  @Option({
    description:
      "Give the whole report of a running database instead, e.g. postgresql://user:password@host:5432/database. Without it, the migrations of the working directory are read from a throwaway container, which needs Docker",
    flags: "--source-uri <uri>",
  })
  parseSourceUri(value: string): string {
    return value;
  }

  /** Parses the boolean `--write` flag. */
  @Option({
    description:
      "Record the report in documentation/normalization.md, for --check to compare with",
    flags: "--write",
  })
  parseWrite(): boolean {
    return true;
  }

  /**
   * Reads the database, then compares, records, or gives its report.
   * @throws When an option or the database cannot be used, the password masked.
   */
  async run(
    _passedParameters: string[],
    options: PostgresqlNormalizationMeasureOptions,
  ): Promise<void> {
    const { format, output, write, ...plan } = this.parse(options);
    const { outcomes, project } = await this.analysis.analyze(plan);
    const [outcome] = outcomes;
    if (outcome === undefined) {
      return;
    }
    const report = this.reports.build(outcome);

    const isWhole =
      format !== undefined ||
      output !== undefined ||
      plan.sourceUri !== undefined;
    const markdown = this.reports.renderMarkdown(report);
    if (write) {
      this.writeFile(POSTGRES_NORMALIZATION_RECORD, markdown);
      return;
    }
    const contents = isWhole
      ? format === "json"
        ? `${JSON.stringify(report, null, 2)}\n`
        : markdown
      : this.compareRecord(markdown, project);
    if (output === undefined) {
      process.stdout.write(contents || POSTGRES_NORMALIZATION_NOTHING_CHANGED);
    } else {
      this.writeFile(output, contents);
    }
  }
}
