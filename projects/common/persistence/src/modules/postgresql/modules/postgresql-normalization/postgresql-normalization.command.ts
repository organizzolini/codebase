import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";

import { PostgresqlNormalizationReportService } from "./modules/postgresql-normalization-report/postgresql-normalization-report.service";
import {
  POSTGRES_NORMALIZATION_ERRORS_SCHEMA,
  POSTGRESQL_NORMALIZATION_OPTIONS_SCHEMA,
  PostgresqlNormalizationOptionsError,
} from "./postgresql-normalization.constants";
import { PostgresqlNormalizationService } from "./postgresql-normalization.service";

import type {
  PostgresNormalizationAnalysis,
  PostgresqlNormalizationCommandOptions,
  PostgresqlNormalizationCommandPlan,
} from "./postgresql-normalization.types";

/**
 * Prints where the tables of a running database repeat facts, and writes the report to files when asked. Findings never fail it; only an error does.
 */
@Command({
  description:
    "Report how far a database is normalized: each table's normal form, its repeated cells, and the columns behind them. Changes nothing in the database",
  name: "postgresql-normalization",
})
@Injectable()
export class PostgresqlNormalizationCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly credentials: PostgresqlCredentialsService,
    private readonly reports: PostgresqlNormalizationReportService,
    private readonly service: PostgresqlNormalizationService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(PostgresqlNormalizationCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Checks that a file can be replaced, or made in its folder.
   * @throws PostgresqlNormalizationOptionsError when it cannot.
   */
  private checkOutput(flag: string, file: string | undefined): void {
    if (file !== undefined && !this.isWritable(file)) {
      throw new PostgresqlNormalizationOptionsError(
        `${flag} cannot write ${file}: name a file in a folder that exists and can be written`,
      );
    }
  }

  /** Whether `file` is a writable file, or new in a writable folder. */
  private isWritable(file: string): boolean {
    const exists = fs.existsSync(file);
    const target = exists ? file : path.dirname(file);
    try {
      fs.accessSync(target, fs.constants.W_OK);
      return fs.statSync(target).isDirectory() !== exists;
    } catch {
      return false;
    }
  }

  /** The error again, without the password or anything a driver attached, such as a query's values. */
  private maskError(error: unknown, password: string): Error {
    // A host with two addresses fails with an error for each, and no message.
    const { data } = POSTGRES_NORMALIZATION_ERRORS_SCHEMA.safeParse(error);
    const causes = data?.errors ?? [error];
    const masked = new Error(
      causes
        .map((cause) =>
          cause instanceof Error ? cause.message : String(cause),
        )
        .map((text) => this.credentials.maskPostgresCredentials(text, password))
        .join("; "),
    );
    if (error instanceof Error) {
      masked.name = error.name;
      masked.stack = this.credentials.maskPostgresCredentials(
        error.stack ?? "",
        password,
      );
    }
    return masked;
  }

  /**
   * Validates every option before anything connects.
   * @throws PostgresqlNormalizationOptionsError, or PostgresUriError for the URI.
   */
  private plan(
    options: PostgresqlNormalizationCommandOptions,
  ): PostgresqlNormalizationCommandPlan {
    const { data, error } =
      POSTGRESQL_NORMALIZATION_OPTIONS_SCHEMA.safeParse(options);
    if (error) {
      throw new PostgresqlNormalizationOptionsError(
        error.issues.map(({ message }) => message).join("; "),
      );
    }

    const {
      examples,
      maximumRows,
      minimumSupport,
      schema,
      schemaOnly,
      sourceUri,
      table,
      ...outputs
    } = data;
    this.checkOutput("--output-json", outputs.outputJson);
    this.checkOutput("--output-markdown", outputs.outputMarkdown);

    return {
      ...outputs,
      connection: this.credentials.parsePostgresUri(sourceUri, "--source-uri"),
      options: {
        examples,
        maximumRows,
        minimumSupport,
        schemaOnly,
        ...(schema === undefined ? {} : { schemas: schema }),
        ...(table === undefined ? {} : { tables: table }),
      },
    };
  }

  /** Prints the report, then any examples, which go to no file, and writes the files named. */
  private write(
    { options, outputJson, outputMarkdown }: PostgresqlNormalizationCommandPlan,
    { examples, ...report }: PostgresNormalizationAnalysis,
  ): void {
    process.stdout.write(this.reports.renderText(report));
    if (options.examples) {
      const lines =
        examples.length === 0
          ? ["No near dependency to show rows of."]
          : ["Examples", ...examples];
      process.stdout.write(`\n${lines.join("\n")}\n`);
    }

    for (const { contents, file } of [
      { contents: this.reports.renderJson(report), file: outputJson },
      {
        contents: this.reports.renderMarkdown(report),
        file: outputMarkdown,
      },
    ]) {
      if (file !== undefined) {
        fs.writeFileSync(file, contents);
        process.stderr.write(`📝 Wrote ${file}\n`);
      }
    }
  }

  // 🌎 Public Methods

  /** Parses the boolean `--examples` flag. */
  @Option({
    description:
      "Print example rows of each near dependency after the report. This prints private rows from the tables; they go to standard output only, never to a file",
    flags: "--examples",
  })
  parseExamples(): boolean {
    return true;
  }

  /** Parses `--maximum-rows`, checked with the other options. */
  @Option({
    description:
      "Test tables with more rows than this on a sample only; default 1000000",
    flags: "--maximum-rows <n>",
  })
  parseMaximumRows(value: string): string {
    return value;
  }

  /** Parses `--minimum-support`, checked with the other options. */
  @Option({
    description:
      "Average rows per distinct value that a dependency needs, so that chance is not read as a rule; default 2",
    flags: "--minimum-support <n>",
  })
  parseMinimumSupport(value: string): string {
    return value;
  }

  /** Parses `--output-json`, the path of the JSON report. */
  @Option({
    description:
      "Also write the report as JSON to this file, replacing it if it exists",
    flags: "--output-json <path>",
  })
  parseOutputJson(value: string): string {
    return value;
  }

  /** Parses `--output-markdown`, the path of the Markdown report. */
  @Option({
    description:
      "Also write the report as Markdown to this file, replacing it if it exists",
    flags: "--output-markdown <path>",
  })
  parseOutputMarkdown(value: string): string {
    return value;
  }

  /** Collects each repeated `--schema` into one list. */
  @Option({
    description:
      "Schema to read; repeat for several. Without it, every non-system schema",
    flags: "--schema <name>",
  })
  parseSchema(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Parses the boolean `--schema-only` flag. */
  @Option({
    description:
      "Read the catalog and no rows, so that findings Postgres does not enforce stay suspected",
    flags: "--schema-only",
  })
  parseSchemaOnly(): boolean {
    return true;
  }

  /** Parses `--source-uri`, the database to read. */
  @Option({
    description:
      "Connection URI of the database to read, e.g. postgresql://user:password@host:5432/database",
    flags: "--source-uri <uri>",
  })
  parseSourceUri(value: string): string {
    return value;
  }

  /** Collects each repeated `--table` into one list. */
  @Option({
    description:
      "Table to report, as schema.table, or by its name alone when one schema is read; repeat for several. Without it, every table",
    flags: "--table <name>",
  })
  parseTable(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /**
   * Reads the database, then prints and writes its report.
   * @throws When an option or the database cannot be used, the password masked.
   */
  async run(
    _passedParameters: string[],
    options: PostgresqlNormalizationCommandOptions,
  ): Promise<void> {
    const plan = this.plan(options);
    const { connection } = plan;
    const dataSource = this.credentials.dataSource(connection);
    let analysis: PostgresNormalizationAnalysis;
    try {
      try {
        await dataSource.initialize();
        analysis = await this.service.analyze(dataSource, plan.options);
      } finally {
        if (dataSource.isInitialized) await dataSource.destroy();
      }
    } catch (error) {
      throw this.maskError(error, connection.password);
    }

    this.write(plan, analysis);
  }
}
