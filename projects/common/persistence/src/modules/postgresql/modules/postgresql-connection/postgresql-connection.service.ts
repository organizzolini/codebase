import { Injectable } from "@nestjs/common";

import { generatedEntitiesOf } from "../../../render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities";
import {
  MigrationFailedError,
  POSTGRES_CONNECTION_FIELDS,
} from "../../postgresql.constants";

import {
  postgresDataSourceOptions,
  postgresEnvironmentKey,
  postgresSettingsSchema,
} from "./postgresql-connection.utilities";

import type {
  PostgresConnection,
  PostgresConnectionSource,
  PostgresqlModuleOptions,
} from "../../postgresql.types";
import type { TypeOrmModuleOptions } from "@nestjs/typeorm";
import type { EntityManager, EntityTarget } from "typeorm";

/**
 * Builds a project's Postgres connection and TypeORM module options from its
 * prefixed variables, and refreshes materialized views over a connection.
 */
@Injectable()
export class PostgresqlConnectionService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reads and defaults the connection described by the project's prefixed variables. */
  connection({
    environment,
    project,
  }: PostgresConnectionSource): PostgresConnection {
    return this.readConnection(project, (key) => environment[key]);
  }

  /** Reads and defaults the project's connection through `read`, ignoring unprefixed variables. */
  readConnection(
    project: string,
    read: (key: string) => unknown,
  ): PostgresConnection {
    const settings: Record<string, unknown> = {};

    for (const field of POSTGRES_CONNECTION_FIELDS) {
      settings[field] = read(postgresEnvironmentKey(project, field));
    }

    return postgresSettingsSchema(project).parse(settings);
  }

  /**
   * Refreshes each materialized `ViewEntity` in `views` in order, without locking readers; the one statement TypeORM cannot write.
   */
  public async refreshMaterializedViews(
    manager: EntityManager,
    views: readonly EntityTarget<object>[],
  ): Promise<void> {
    for (const view of views) {
      const { tablePath } = manager.dataSource.getMetadata(view);
      const parts: string[] = [];
      for (const part of tablePath.split(".")) {
        parts.push(manager.dataSource.driver.escape(part));
      }
      await manager.query(
        `refresh materialized view concurrently ${parts.join(".")}`,
      );
    }
  }

  /** Builds TypeORM's module options for `connection`, expanding generated graph entities and retrying only non-migration errors. */
  typeOrmOptions(
    connection: PostgresConnection,
    { entities, migrations = [] }: PostgresqlModuleOptions,
  ): TypeOrmModuleOptions {
    return {
      ...postgresDataSourceOptions(connection, {
        entities: Array.isArray(entities)
          ? [...entities, ...generatedEntitiesOf(entities)]
          : entities,
        migrations,
      }),
      // Connection errors are retried while Postgres starts; a failed migration is not.
      toRetry: (error: unknown) => !(error instanceof MigrationFailedError),
    };
  }
}
