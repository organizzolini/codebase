import { Injectable } from "@nestjs/common";

import {
  POSTGRES_READING_VIEWS_SCHEMA,
  POSTGRES_READING_VIEWS_SQL,
  PostgresViewsError,
} from "../../postgresql-utilities.constants";
import { PostgresqlCredentialsService } from "../postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../postgresql-tables/postgresql-tables.service";

import type {
  PostgresReadingView,
  PostgresRestoreOptions,
} from "../../postgresql-utilities.types";

/**
 * Finds the views that read a table, which Postgres will not drop from under
 * them.
 */
@Injectable()
export class PostgresqlViewsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly credentials: PostgresqlCredentialsService,
    private readonly tableNames: PostgresqlTablesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * SQL that drops `views` in the order given. It never cascades, so an object
   * the list misses stops the drop instead of being lost.
   */
  dropViewsSql(views: readonly PostgresReadingView[]): string {
    return views
      .map(
        ({ isMaterialized, name }) =>
          `DROP ${isMaterialized ? "MATERIALIZED VIEW" : "VIEW"} ${name};\n`,
      )
      .join("");
  }

  /**
   * The views in any schema that read `tables`, directly or through another
   * view, each before what it reads; none of `tables` itself.
   * @throws PostgresViewsError when it cannot connect or run.
   */
  async readingViews({
    connection,
    tables,
  }: Pick<PostgresRestoreOptions, "connection" | "tables">): Promise<
    PostgresReadingView[]
  > {
    const dataSource = this.credentials.dataSource(connection);

    try {
      await dataSource.initialize();
      return POSTGRES_READING_VIEWS_SCHEMA.parse(
        await dataSource.query<unknown[]>(POSTGRES_READING_VIEWS_SQL, [
          tables.map((table) => this.tableNames.quotePostgresTable(table)),
        ]),
      );
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new PostgresViewsError(
        this.credentials.maskPostgresCredentials(detail, connection.password),
      );
    } finally {
      if (dataSource.isInitialized) await dataSource.destroy();
    }
  }
}
