import { Inject, Injectable, Optional } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { PostgresqlConnectionService } from "./modules/postgresql-connection/postgresql-connection.service";
import { DATABASE_OPTIONS } from "./postgresql.constants";

import type {
  PostgresConnection,
  PostgresqlModuleOptions,
} from "./postgresql.types";
import type {
  TypeOrmModuleOptions,
  TypeOrmOptionsFactory,
} from "@nestjs/typeorm";

/**
 * Turns the options `PostgresqlModule.forRoot` was given, and the project's
 * `<PROJECT>_POSTGRES_*` variables read through `ConfigService`, into
 * TypeORM's options: the factory `TypeOrmModule.forRootAsync` is handed.
 *
 * Unprefixed `POSTGRES_*` variables are never read, so the root's admin
 * login, which Nx loads into every task, cannot reach an application.
 */
@Injectable()
export class PostgresqlService implements TypeOrmOptionsFactory {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigService,
    private readonly postgresqlConnection: PostgresqlConnectionService,
    @Inject(DATABASE_OPTIONS)
    @Optional()
    private readonly options?: PostgresqlModuleOptions,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The options `forRoot` provides. Optional only so the bare module still
   * boots; using it without them throws.
   */
  private databaseOptions(): PostgresqlModuleOptions {
    if (this.options === undefined) {
      throw new Error(
        "PostgresqlService has no options: import PostgresqlModule.forRoot({ project, entities }) rather than PostgresqlModule.",
      );
    }

    return this.options;
  }

  // 🌎 Public Methods

  /** Where the project's database is, read from its prefixed variables and defaulted from its name. */
  connection(): PostgresConnection {
    const { project } = this.databaseOptions();

    return this.postgresqlConnection.readConnection(project, (key) =>
      this.configurationService.get<unknown>(key),
    );
  }

  /** TypeORM's options for the project's connection, with the migrations it was given, if any. */
  createTypeOrmOptions(): TypeOrmModuleOptions {
    const options = this.databaseOptions();

    return this.postgresqlConnection.typeOrmOptions(this.connection(), options);
  }
}
