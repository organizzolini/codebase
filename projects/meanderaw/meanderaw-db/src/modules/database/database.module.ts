import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { DatabaseModule as PersistenceDatabaseModule } from "@codebase/persistence";

import {
  DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
} from "./data-source.constants";
import { DATABASE_PROJECT } from "./database.constants";
import { DatabaseService } from "./database.service";
import { MeanderawDatabaseAggregatesModule } from "./modules/meanderaw-database-aggregates/meanderaw-database-aggregates.module";

/**
 * Connects an application to the Postgres database `MEANDERAW_POSTGRES_*` names, through the shared `DatabaseModule.forRoot` and its naming strategy, with every meanderaw entity registered. Never synchronizes; applies pending migrations at start under an advisory lock.
 *
 * Reads `MEANDERAW_POSTGRES_*` via `ConfigService`, so the importing app's `ConfigModule` must be global.
 */
@Module({
  controllers: [],
  exports: [MeanderawDatabaseAggregatesModule, DatabaseService, TypeOrmModule],
  imports: [
    MeanderawDatabaseAggregatesModule,
    PersistenceDatabaseModule.forRoot({
      entities: [...DATABASE_ENTITIES],
      migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      project: DATABASE_PROJECT,
    }),
    TypeOrmModule.forFeature([...DATABASE_ENTITIES]),
  ],
  providers: [DatabaseService],
})
export class DatabaseModule {}
