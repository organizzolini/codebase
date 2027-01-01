import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { PostgresqlNormalizationReportService } from "./modules/postgresql-normalization-report/postgresql-normalization-report.service";
import { PostgresqlNormalizationSourcesService } from "./modules/postgresql-normalization-sources/postgresql-normalization-sources.service";
import {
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
 * Prints where the tables of a database repeat facts, and writes the report to files when asked. Findings never fail it; only an error does.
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
    private readonly reports: PostgresqlNormalizationReportService,
    private readonly service: PostgresqlNormalizationService,
    private readonly sources: PostgresqlNormalizationSourcesService,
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

  /**
   * Validates every option before anything connects.
   * @throws PostgresqlNormalizationOptionsError.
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
      environment,
      examples,
      extension,
      maximumRows,
      minimumSupport,
      project,
      // A project's report covers its own schema, not what its container adds.
      schema = project === undefined ? undefined : [project],
      schemaOnly,
      seedCommand,
      sourceUri,
      table,
      ...outputs
    } = data;
    this.checkOutput("--output-json", outputs.outputJson);
    this.checkOutput("--output-markdown", outputs.outputMarkdown);

    return {
      ...outputs,
      options: {
        examples,
        maximumRows,
        minimumSupport,
        schemaOnly,
        ...(schema === undefined ? {} : { schemas: schema }),
        ...(table === undefined ? {} : { tables: table }),
      },
      source: {
        extensions: extension,
        schemaOnly,
        ...(environment === undefined ? {} : { environment }),
        ...(project === undefined ? {} : { project }),
        ...(seedCommand === undefined ? {} : { seedCommand }),
        ...(sourceUri === undefined ? {} : { sourceUri }),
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

  /** Parses `--environment`, whose rows the project's schema is tested on. */
  @Option({
    description:
      "With --project, test its schema on the rows of its production or staging database in the cluster, through the read-only login. Needs kubectl",
    flags: "--environment <environment>",
  })
  parseEnvironment(value: string): string {
    return value;
  }

  /** Parses the boolean `--examples` flag. */
  @Option({
    description:
      "Print example rows of each near dependency after the report. This prints private rows from the tables; they go to standard output only, never to a file",
    flags: "--examples",
  })
  parseExamples(): boolean {
    return true;
  }

  /** Collects each repeated `--extension` into one list. */
  @Option({
    description:
      "With --project, an extension to create before its migrations run, e.g. vector; repeat for several",
    flags: "--extension <name>",
  })
  parseExtension(value: string, previous: string[] = []): string[] {
    return [...previous, value];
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

  /** Parses `--project`, whose migrations give the schema. */
  @Option({
    description:
      "Read the schema that the migrations/*.ts of the working directory build in a throwaway container, for this project, e.g. lexico. Needs Docker",
    flags: "--project <name>",
  })
  parseProject(value: string): string {
    return value;
  }

  /** Collects each repeated `--schema` into one list. */
  @Option({
    description:
      "Schema to read; repeat for several. Without it, the project's own with --project, and else every non-system schema",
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

  /** Parses `--seed-command`, which fills the project's container. */
  @Option({
    description:
      "With --project, a shell command that fills the container with rows to test. It gets the container's <PROJECT>_POSTGRES_* variables",
    flags: "--seed-command <command>",
  })
  parseSeedCommand(value: string): string {
    return value;
  }

  /** Parses `--source-uri`, the database to read. */
  @Option({
    description:
      "Connection URI of the running database to read, e.g. postgresql://user:password@host:5432/database. Give this or --project",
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
    const sources = await this.sources.open(plan.source);
    let analysis: PostgresNormalizationAnalysis;
    try {
      try {
        analysis = await this.service.analyze(sources, plan.options);
      } finally {
        await sources.close();
      }
    } catch (error) {
      throw sources.maskError(error);
    }

    this.write(plan, analysis);
  }
}
