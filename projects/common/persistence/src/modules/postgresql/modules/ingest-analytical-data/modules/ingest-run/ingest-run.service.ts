import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { LoggerService } from "@codebase/observability";

import { PostgresqlPortForwardService } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service";
import { postgresDataSourceOptions } from "../../../postgresql-connection/postgresql-connection.utilities";

import {
  ingestDoneMessage,
  ingestPreviewMessage,
  IngestRunError,
  ingestStartMessage,
  SOURCE_VIEW_SUFFIX,
} from "./ingest-run.constants";

import type { IngestRunPlan, IngestRunSession } from "./ingest-run.types";
import type { QueryRunner } from "typeorm";

/**
 * Runs a schema's ingest procedure in one of a project's databases: the local
 * one, or a cluster one over a port forward that closes afterwards. The
 * procedure does the copying; this service only chooses the tables and calls it.
 */
@Injectable()
export class IngestRunService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly portForward: PostgresqlPortForwardService,
  ) {
    this.logger.setContext(IngestRunService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Calls the procedure in one repeatable-read transaction, so every table
   * comes from one snapshot, and rolls back if the procedure fails.
   */
  private async call(
    dataSource: DataSource,
    plan: IngestRunPlan,
    tables: readonly string[],
  ): Promise<void> {
    const runner: QueryRunner = dataSource.createQueryRunner();
    await runner.startTransaction("REPEATABLE READ");
    try {
      await runner.query(
        `CALL ${plan.schema}_analytical.ingest_analytical_data($1, $2::text[], false, $3::boolean)`,
        [plan.schema, tables, plan.replace],
      );
      await runner.commitTransaction();
    } catch (error) {
      await runner.rollbackTransaction();
      throw error;
    } finally {
      await runner.release();
    }
  }

  /**
   * The connection to the plan's database, opening a port forward for one in
   * the cluster.
   * @throws PostgresPortForwardError when the forward cannot open.
   */
  private async open(plan: IngestRunPlan): Promise<IngestRunSession> {
    if (plan.environment !== "local") {
      const forward = await this.portForward.open({
        access: ["write"],
        project: plan.project,
      });
      return {
        close: async () => forward.close(),
        connection: forward.connect(plan.environment, "write"),
        label: `${plan.project}_${plan.environment} in the cluster`,
      };
    }

    if (plan.local === undefined) {
      throw new IngestRunError(
        "A local ingest needs the local database's connection",
      );
    }
    const { database, host, password, port, username } = plan.local;
    return {
      close: async () => {},
      connection: { database, host, password, port, username },
      label: `local ${database}`,
    };
  }

  /** Logs the row count of what each table is copied from; writes nothing. */
  private async preview(
    dataSource: DataSource,
    sources: ReadonlyMap<string, string>,
  ): Promise<void> {
    for (const [table, source] of sources) {
      // count(*) always returns exactly one row.
      const [{ rows }] = await dataSource.query<[{ rows: number }]>(
        `SELECT count(*)::int AS rows FROM ${source}`,
      );
      this.logger.log(ingestPreviewMessage(table, rows));
    }
  }

  /**
   * What the procedure reads for each table: its `<table>_source` view, or the
   * schema's own relation.
   */
  private async sourcesIn(
    dataSource: DataSource,
    schema: string,
  ): Promise<Map<string, string>> {
    const analytical = `${schema}_analytical`;
    const [relations, views] = await Promise.all([
      this.tablesIn(dataSource, schema, ["r", "p", "v", "m"]),
      this.tablesIn(dataSource, analytical, ["v"]),
    ]);
    return new Map([
      ...relations.map((name) => [name, `${schema}.${name}`] as const),
      ...views
        .filter((name) => name.endsWith(SOURCE_VIEW_SUFFIX))
        .map(
          (name) =>
            [
              name.slice(0, -SOURCE_VIEW_SUFFIX.length),
              `${analytical}.${name}`,
            ] as const,
        ),
    ]);
  }

  /** The relations in `schema` of the given `pg_class` kinds, in name order. */
  private async tablesIn(
    dataSource: DataSource,
    schema: string,
    kinds: readonly string[],
  ): Promise<string[]> {
    const rows = await dataSource.query<{ table_name: string }[]>(
      "SELECT relname AS table_name FROM pg_class WHERE relnamespace = to_regnamespace($1) AND relkind::text = ANY($2) ORDER BY relname",
      [schema, kinds],
    );
    return rows.map(({ table_name: name }) => name);
  }

  /** The tables to copy, each with its source: the named ones, else every analytical table with a source. */
  private async tablesOf(
    dataSource: DataSource,
    plan: IngestRunPlan,
  ): Promise<Map<string, string>> {
    const analytical = `${plan.schema}_analytical`;
    const [sources, twins] = await Promise.all([
      this.sourcesIn(dataSource, plan.schema),
      // Nothing can be copied into a view, so one is never a twin.
      this.tablesIn(dataSource, analytical, ["r", "p"]),
    ]);

    if (plan.tables === undefined) {
      const tables = [...sources]
        .filter(([table]) => twins.includes(table))
        .toSorted(([first], [second]) => first.localeCompare(second));
      if (tables.length === 0) {
        throw new IngestRunError(
          `${analytical} holds no table that ${plan.schema} also has, so there is nothing to ingest`,
        );
      }
      return new Map(tables);
    }

    const tables = new Map<string, string>();
    for (const table of plan.tables) {
      const source = sources.get(table);
      if (source === undefined) {
        throw new IngestRunError(`${table} is not a table in ${plan.schema}`);
      }
      if (!twins.includes(table)) {
        throw new IngestRunError(
          `${table} has no analytical table in ${analytical}`,
        );
      }
      tables.set(table, source);
    }
    return tables;
  }

  // 🌎 Public Methods

  /**
   * Ingests the plan's tables into the plan's database, closing the forward
   * however it ends. @throws IngestRunError, PostgresPortForwardError.
   */
  async run(plan: IngestRunPlan): Promise<void> {
    const session = await this.open(plan);

    try {
      const dataSource = new DataSource(
        postgresDataSourceOptions(
          { ...session.connection, schema: plan.schema },
          { entities: [], migrations: [] },
        ),
      );
      await dataSource.initialize();

      try {
        const sources = await this.tablesOf(dataSource, plan);
        const tables = [...sources.keys()];
        this.logger.log(ingestStartMessage(plan, tables, session.label));
        await (plan.dryRun
          ? this.preview(dataSource, sources)
          : this.call(dataSource, plan, tables));
        this.logger.log(ingestDoneMessage(plan.dryRun, session.label));
      } finally {
        await dataSource.destroy();
      }
    } finally {
      await session.close();
    }
  }
}
