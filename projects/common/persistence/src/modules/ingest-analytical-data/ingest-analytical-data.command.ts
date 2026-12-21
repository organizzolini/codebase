import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { postgresConnection } from "../postgresql/modules/postgresql-connection/postgresql-connection.utilities";

import {
  INGEST_ANALYTICAL_DATA_DESCRIPTION,
  INGEST_ANALYTICAL_DATA_OPTIONS_SCHEMA,
  IngestAnalyticalDataError,
} from "./ingest-analytical-data.constants";
import { IngestRunService } from "./modules/ingest-run/ingest-run.service";

import type { PostgresConnection } from "../postgresql/postgresql.types";
import type { IngestAnalyticalDataCommandOptions } from "./ingest-analytical-data.types";
import type { IngestRunPlan } from "./modules/ingest-run/ingest-run.types";

/**
 * Copies a schema's tables into their DuckLake analytical twins by calling the
 * schema's ingest procedure in the chosen database. Every option is validated
 * before any connection opens.
 */
@Command({
  description: INGEST_ANALYTICAL_DATA_DESCRIPTION,
  name: "ingest-analytical-data",
})
@Injectable()
export class IngestAnalyticalDataCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly ingest: IngestRunService,
  ) {
    super();
    this.logger.setContext(IngestAnalyticalDataCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The project's local connection, from its `<PROJECT>_POSTGRES_*` variables.
   * @throws IngestAnalyticalDataError when they cannot be used.
   */
  private localOf(project: string): PostgresConnection {
    try {
      return postgresConnection({ environment: process.env, project });
    } catch (error) {
      throw new IngestAnalyticalDataError(
        `The ${project.toUpperCase()}_POSTGRES_* variables cannot be used: ${String(error)}`,
      );
    }
  }

  /**
   * Validates every option and reads the local connection, before any
   * connection opens.
   * @throws IngestAnalyticalDataError.
   */
  private plan(options: IngestAnalyticalDataCommandOptions): IngestRunPlan {
    const parsed = INGEST_ANALYTICAL_DATA_OPTIONS_SCHEMA.safeParse(options);
    if (!parsed.success) {
      throw new IngestAnalyticalDataError(
        parsed.error.issues.map(({ message }) => message).join("; "),
      );
    }

    const { dryRun, environment, project, replace, schema, table } =
      parsed.data;
    return {
      dryRun: dryRun === true,
      environment,
      local: environment === "local" ? this.localOf(project) : undefined,
      project,
      replace: replace === true,
      schema,
      tables: table,
    };
  }

  // 🌎 Public Methods

  /** Parses `--dry-run`, which prints each table's row count and writes nothing. */
  @Option({
    description:
      "Do everything but the writes: connect, and say how many rows each table would copy",
    flags: "--dry-run",
  })
  parseDryRun(): boolean {
    return true;
  }

  /** Parses `--environment`, which picks the database to ingest into. */
  @Option({
    description:
      "Where to ingest: local (the project's <PROJECT>_POSTGRES_* database), or the project's production or staging database in the cluster",
    flags: "--environment <environment>",
  })
  parseEnvironment(value: string): string {
    return value;
  }

  /** Parses `--project`, whose database is ingested. */
  @Option({
    description:
      "The project whose database to ingest, e.g. caelundas; its local database comes from its <PROJECT>_POSTGRES_* variables",
    flags: "--project <name>",
  })
  parseProject(value: string): string {
    return value;
  }

  /** Parses `--replace`, which drops and rebuilds the DuckLake data. */
  @Option({
    description:
      "Drop and rebuild the DuckLake data of every table, rather than only refreshing it",
    flags: "--replace",
  })
  parseReplace(): boolean {
    return true;
  }

  /** Parses `--schema`, whose tables are copied. */
  @Option({
    description:
      "The source schema; its analytical twins live in <schema>_analytical",
    flags: "--schema <schema>",
  })
  parseSchema(value: string): string {
    return value;
  }

  /** Collects each repeated `--table` into one list. */
  @Option({
    description:
      "Table to ingest, in the schema; repeat for several. Without it, every table the analytical schema holds that the source also has",
    flags: "--table <name>",
  })
  parseTable(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Runs the ingest of the options' tables. */
  async run(
    _passedParameters: string[],
    options: IngestAnalyticalDataCommandOptions,
  ): Promise<void> {
    await this.ingest.run(this.plan(options));
  }
}
