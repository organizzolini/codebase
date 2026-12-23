import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";

import {
  POSTGRESQL_REFRESH_VIEWS_SCHEMA,
  POSTGRESQL_REFRESH_VIEWS_SQL,
  PostgresqlRefreshError,
  refreshFailedMessage,
} from "./postgresql-refresh.constants";

import type { PostgresqlRefreshOptions } from "./postgresql-refresh.types";

/**
 * Refreshes every materialized view of a schema, those it reads first, so a
 * sync's rows show in them. Views are found in the catalog, and refreshed
 * without `CONCURRENTLY`, which a never-populated view refuses.
 */
@Injectable()
export class PostgresqlRefreshService {
  // 🏗 Dependency Injection

  constructor(
    private readonly credentials: PostgresqlCredentialsService,
    private readonly tableNames: PostgresqlTablesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Analyzes `tables`, so the views are planned on the rows just written, then
   * refreshes `views` in order.
   * @throws PostgresqlRefreshError naming the view that failed.
   */
  private async refreshInOrder(
    dataSource: DataSource,
    { connection, tables }: PostgresqlRefreshOptions,
    views: readonly string[],
  ): Promise<void> {
    const quoted = tables.map((table) =>
      this.tableNames.quotePostgresTable(table),
    );
    await dataSource.query(`ANALYZE ${quoted.join(", ")}`);
    for (const view of views) {
      try {
        await dataSource.query(`REFRESH MATERIALIZED VIEW ${view}`);
      } catch (error) {
        throw new PostgresqlRefreshError(
          refreshFailedMessage(
            view,
            this.credentials.maskPostgresCredentials(
              String(error),
              connection.password,
            ),
          ),
        );
      }
    }
  }

  // 🌎 Public Methods

  /**
   * Resolves the schema's materialized views in refresh order, refreshed unless
   * this is a dry run. @throws PostgresqlRefreshError.
   */
  async refresh(options: PostgresqlRefreshOptions): Promise<string[]> {
    const { database, host, password, port, username } = options.connection;
    const dataSource = new DataSource({
      applicationName: "database",
      database,
      host,
      logging: false,
      password,
      port,
      type: "postgres",
      username,
    });
    await dataSource.initialize();

    try {
      const rows: unknown = await dataSource.query(
        POSTGRESQL_REFRESH_VIEWS_SQL,
        [options.schema],
      );
      const views = POSTGRESQL_REFRESH_VIEWS_SCHEMA.parse(rows).map(
        ({ name }) => name,
      );
      if (!options.dryRun && views.length > 0) {
        await this.refreshInOrder(dataSource, options, views);
      }
      return views;
    } finally {
      await dataSource.destroy();
    }
  }
}
