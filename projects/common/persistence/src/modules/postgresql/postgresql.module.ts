import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { PostgresqlConnectionModule } from "./modules/postgresql-connection/postgresql-connection.module";
import { openDataSource } from "./modules/postgresql-connection/postgresql-connection.utilities";
import { DATABASE_OPTIONS } from "./postgresql.constants";
import { PostgresqlService } from "./postgresql.service";

import type { PostgresqlModuleOptions } from "./postgresql.types";
import type { DynamicModule } from "@nestjs/common";

/**
 * Connects a project to its own Postgres database through TypeORM:
 *
 * ```ts
 * PostgresqlModule.forRoot({ entities: [Meander], project: "meanderaw" })
 * ```
 *
 * Reads `<PROJECT>_POSTGRES_*`, so `ConfigModule` must be global. Never
 * synchronizes; applies `options.migrations`, if given, under an advisory lock
 * at start.
 */
@Module({
  controllers: [],
  exports: [PostgresqlService],
  imports: [PostgresqlConnectionModule],
  providers: [PostgresqlService],
})
export class PostgresqlModule {
  /** Connects the importing application as `options.project`. */
  static forRoot(options: PostgresqlModuleOptions): DynamicModule {
    const optionsProvider = { provide: DATABASE_OPTIONS, useValue: options };

    return {
      exports: [TypeOrmModule],
      imports: [
        TypeOrmModule.forRootAsync({
          dataSourceFactory: async (dataSourceOptions) => {
            if (dataSourceOptions === undefined) {
              throw new Error("TypeORM gave no options to open a data source.");
            }

            return openDataSource(dataSourceOptions);
          },
          extraProviders: [optionsProvider],
          imports: [PostgresqlConnectionModule],
          useClass: PostgresqlService,
        }),
      ],
      module: PostgresqlModule,
      providers: [optionsProvider],
    };
  }
}
