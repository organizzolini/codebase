import { Injectable } from "@nestjs/common";

import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";

import {
  POSTGRESQL_REFRESH_VIEWS_SCHEMA,
  POSTGRESQL_REFRESH_VIEWS_SQL,
  PostgresqlRefreshError,
  refreshFailedMessage,
} from "./postgresql-refresh.constants";

import type { PostgresqlRefreshOptions } from "./postgresql-refresh.types";
import type { DataSource } from "typeorm";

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
   * Analyzes the quoted `tables`, so views are planned on the new rows, then
   * refreshes `views` in order.
   * @throws PostgresqlRefreshError naming the view that failed.
   */
  private async refreshInOrder(
    dataSource: DataSource,
    { connection }: PostgresqlRefreshOptions,
    { tables, views }: { tables: string; views: readonly string[] },
  ): Promise<void> {
    await dataSource.query(`ANALYZE ${tables}`);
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
    const dataSource = this.credentials.dataSource(options.connection);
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
        const tables = options.tables
          .map((table) => this.tableNames.quotePostgresTable(table))
          .join(", ");
        await this.refreshInOrder(dataSource, options, { tables, views });
      }
      return views;
    } finally {
      await dataSource.destroy();
    }
  }
}
