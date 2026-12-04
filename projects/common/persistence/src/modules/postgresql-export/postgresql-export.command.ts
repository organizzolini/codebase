import { randomUUID } from "node:crypto";
import fs from "node:fs";

import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { PostgresqlCredentialsService } from "../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlDumpService } from "../postgresql-utilities/modules/postgresql-dump/postgresql-dump.service";
import { PostgresqlTablesService } from "../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresClientError } from "../postgresql-utilities/postgresql-utilities.constants";
import { PostgresqlUtilitiesService } from "../postgresql-utilities/postgresql-utilities.service";

import {
  dryRunMessages,
  existingFileMessage,
  missingTablesMessage,
  POSTGRESQL_EXPORT_OPTION_MESSAGES,
  PostgresqlExportOptionsError,
  PostgresqlExportTableError,
} from "./postgresql-export.constants";

import type { PostgresContent } from "../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresqlExportCommandOptions,
  PostgresqlExportPlan,
} from "./postgresql-export.types";

/**
 * Dumps selected tables from the database a URI names into one
 * custom-format file, through `pg_dump`. Every option is validated before
 * the export starts, and the password reaches `pg_dump` only through its
 * environment.
 */
@Command({
  description:
    "Export selected tables from a database to a custom-format dump file",
  name: "postgresql-export",
})
@Injectable()
export class PostgresqlExportCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly postgresClient: PostgresqlUtilitiesService,
    private readonly credentials: PostgresqlCredentialsService,
    private readonly dumps: PostgresqlDumpService,
    private readonly tableNames: PostgresqlTablesService,
  ) {
    super();
    this.logger.setContext(PostgresqlExportCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * `error`, or an `PostgresqlExportTableError` naming the tables when it is
   * `pg_dump` reporting that `--table` matched nothing in `source`.
   */
  private explain(error: unknown, source: string): unknown {
    if (!(error instanceof PostgresClientError)) return error;
    const missing = this.dumps.missingDumpTables(error.detail);
    return missing.length === 0
      ? error
      : new PostgresqlExportTableError(missingTablesMessage(missing, source));
  }

  /**
   * Logs what the export would do, the `--dry-run` plan: the source, the
   * tables, what is exported of them, and what happens to the file.
   */
  private logDryRun(plan: PostgresqlExportPlan): void {
    for (const line of dryRunMessages(
      plan,
      fs.existsSync(plan.file),
      (content) => this.dumps.describePostgresContent(content),
    )) {
      this.logger.log(line);
    }
  }

  /**
   * Validates every option and resolves the tables before anything runs.
   * @throws On the first option that cannot be used.
   */
  private plan(options: PostgresqlExportCommandOptions): PostgresqlExportPlan {
    const sourceUri = this.requireOption(
      options.sourceUri,
      POSTGRESQL_EXPORT_OPTION_MESSAGES.sourceUri,
    );
    const tables = this.requireOption(
      options.table,
      POSTGRESQL_EXPORT_OPTION_MESSAGES.table,
    );
    const content = this.selectContent(options);
    const file = this.requireOption(
      options.file,
      POSTGRESQL_EXPORT_OPTION_MESSAGES.file,
    );

    const connection = this.credentials.parsePostgresUri(
      sourceUri,
      "--source-uri",
    );

    if (options.overwrite !== true && fs.existsSync(file)) {
      throw new PostgresqlExportOptionsError(existingFileMessage(file));
    }

    return {
      connection,
      content,
      file,
      source: this.credentials.maskPostgresCredentials(
        sourceUri,
        connection.password,
      ),
      // One table named twice, once resolved in --schema, is dumped once.
      tables: [
        ...new Set(this.tableNames.qualifyTableNames(tables, options.schema)),
      ],
    };
  }

  /**
   * Returns `value`, or throws when the option was not given. A repeatable
   * option given no times arrives as `undefined`.
   */
  private requireOption<Value>(
    value: undefined | Value,
    message: string,
  ): Value {
    if (value === undefined) throw new PostgresqlExportOptionsError(message);
    return value;
  }

  /**
   * The content `--data` and `--ddl` select; at least one is required.
   *
   * @throws PostgresqlExportOptionsError when neither was given.
   */
  private selectContent({
    data,
    ddl,
  }: PostgresqlExportCommandOptions): PostgresContent {
    const content = { data: data === true, ddl: ddl === true };
    if (!content.data && !content.ddl) {
      throw new PostgresqlExportOptionsError(
        POSTGRESQL_EXPORT_OPTION_MESSAGES.content,
      );
    }
    return content;
  }

  // 🌎 Public Methods

  /** Parses the boolean `--data` flag. */
  @Option({
    description: "Export the tables' rows; combine with --ddl for both",
    flags: "--data",
  })
  parseData(): boolean {
    return true;
  }

  /** Parses the boolean `--ddl` flag. */
  @Option({
    description:
      "Export the tables' definitions (DDL); combine with --data for both",
    flags: "--ddl",
  })
  parseDdl(): boolean {
    return true;
  }

  /** Parses the boolean `--dry-run` flag. */
  @Option({
    description:
      "Check the options, print what would be exported, and connect to no database and write no file",
    flags: "--dry-run",
  })
  parseDryRun(): boolean {
    return true;
  }

  /** Parses `--file`, the dump file to write. */
  @Option({
    description: "Path of the custom-format dump file to write",
    flags: "--file <path>",
  })
  parseFile(value: string): string {
    return value;
  }

  /** Parses the boolean `--overwrite` flag. */
  @Option({
    description: "Replace --file when it already exists",
    flags: "--overwrite",
  })
  parseOverwrite(): boolean {
    return true;
  }

  /** Parses `--schema`, the schema unqualified `--table` names resolve in. */
  @Option({
    description:
      "Schema that unqualified --table names resolve in; without it, name every table as schema.table",
    flags: "--schema <name>",
  })
  parseSchema(value: string): string {
    return value;
  }

  /** Parses `--source-uri`, the database to export from. */
  @Option({
    description:
      "Connection URI of the database to export from, e.g. postgresql://user:password@host:5432/database",
    flags: "--source-uri <uri>",
  })
  parseSourceUri(value: string): string {
    return value;
  }

  /** Collects each repeated `--table` into one list. */
  @Option({
    description: "Table to export; repeat for several",
    flags: "--table <name>",
  })
  parseTable(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /**
   * Validates the options, then dumps the selected tables to `--file`, which a
   * failed dump leaves untouched. `--dry-run` stops after the tool check.
   */
  async run(
    _passedParameters: string[],
    options: PostgresqlExportCommandOptions,
  ): Promise<void> {
    const plan = this.plan(options);
    await this.postgresClient.ensureTool("pg_dump");
    if (options.dryRun === true) {
      this.logDryRun(plan);
      return;
    }
    const content = this.dumps.describePostgresContent(plan.content);
    this.logger.log(
      `📦 Exporting ${content} of ${plan.tables.join(", ")} from ${plan.source} to ${plan.file}`,
    );

    // pg_dump truncates its output before it resolves tables, so it writes
    // beside --file and the result replaces it only once the dump succeeded.
    const partial = `${plan.file}.${randomUUID()}.partial`;
    try {
      await this.postgresClient.dump({ ...plan, file: partial });
      fs.renameSync(partial, plan.file);
    } catch (error) {
      fs.rmSync(partial, { force: true });
      throw this.explain(error, plan.source);
    }

    const count = plan.tables.length;
    this.logger.log(
      `✅ Exported ${String(count)} ${count === 1 ? "table" : "tables"} (${content}) to ${plan.file}`,
    );
  }
}
