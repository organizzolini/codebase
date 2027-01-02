import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { PostgresqlNormalizationOptionsError } from "../../postgresql-normalization.constants";
import { PostgresqlNormalizationAnalysisService } from "../postgresql-normalization-analysis/postgresql-normalization-analysis.service";
import { PostgresqlNormalizationReportService } from "../postgresql-normalization-report/postgresql-normalization-report.service";

import { POSTGRESQL_NORMALIZATION_MEASURE_SCHEMA } from "./postgresql-normalization-measure.constants";

import type { PostgresqlNormalizationMeasureOptions } from "./postgresql-normalization-measure.types";

/**
 * Reports where the tables of a database repeat facts. Findings never fail it; only an error does.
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
    private readonly reports: PostgresqlNormalizationReportService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(PostgresqlNormalizationMeasureCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
    const { output } = data;
    if (
      output !== undefined &&
      !fs.existsSync(path.resolve(path.dirname(output)))
    ) {
      throw new PostgresqlNormalizationOptionsError(
        `cannot write ${output}: there is no folder ${path.dirname(output)}`,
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

  /** Parses `--format`, which the report is given in. */
  @Option({
    description: "Give the report as markdown, the default, or json",
    flags: "--format <format>",
  })
  parseFormat(value: string): string {
    return value;
  }

  /** Parses `--output`, the file of the report. */
  @Option({
    description: "Write the report to this file, and not to standard output",
    flags: "--output <path>",
  })
  parseOutput(value: string): string {
    return value;
  }

  /** Parses `--source-uri`, the database to read. */
  @Option({
    description:
      "The running database to read, e.g. postgresql://user:password@host:5432/database",
    flags: "--source-uri <uri>",
    required: true,
  })
  parseSourceUri(value: string): string {
    return value;
  }

  /**
   * Reads the database, then gives its report.
   * @throws When an option or the database cannot be used, the password masked.
   */
  async run(
    _passedParameters: string[],
    options: PostgresqlNormalizationMeasureOptions,
  ): Promise<void> {
    const { format, output, ...plan } = this.parse(options);
    const report = this.reports.build(await this.analysis.analyze(plan));
    const contents =
      format === "json"
        ? `${JSON.stringify(report, null, 2)}\n`
        : this.reports.renderMarkdown(report);
    if (output === undefined) {
      process.stdout.write(contents);
    } else {
      this.writeFile(output, contents);
    }
  }
}
