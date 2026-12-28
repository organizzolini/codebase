import { Injectable } from "@nestjs/common";

import {
  POSTGRES_READING_VIEWS_SCHEMA,
  POSTGRES_READING_VIEWS_SQL,
  PostgresViewsError,
} from "../../postgresql-utilities.constants";
import { PostgresqlCredentialsService } from "../postgresql-credentials/postgresql-credentials.service";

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

  constructor(private readonly credentials: PostgresqlCredentialsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The views in any schema that read `tables`, each before what it reads.
   * @throws PostgresViewsError.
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
        await dataSource.query<unknown[]>(POSTGRES_READING_VIEWS_SQL, [tables]),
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
