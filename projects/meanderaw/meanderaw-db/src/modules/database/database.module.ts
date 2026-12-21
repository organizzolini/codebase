import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { DatabaseModule as PersistenceDatabaseModule } from "@codebase/persistence";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DATABASE_PROJECT } from "./database.constants";
import { DatabaseService } from "./database.service";
import { MeanderawDatabaseAggregatesModule } from "./modules/meanderaw-database-aggregates/meanderaw-database-aggregates.module";
import { MeanderawDatabasePatternsModule } from "./modules/meanderaw-database-patterns/meanderaw-database-patterns.module";

/**
 * Connects an application to the Postgres database `MEANDERAW_POSTGRES_*` names, through the shared `DatabaseModule.forRoot` and its naming strategy, with every meanderaw entity registered. Never synchronizes or runs migrations on start: `nx run meanderaw-db:migration:run` does that.
 *
 * Reads `MEANDERAW_POSTGRES_*` via `ConfigService`, so the importing app's `ConfigModule` must be global.
 */
@Module({
  controllers: [],
  exports: [MeanderawDatabaseAggregatesModule, DatabaseService, TypeOrmModule],
  imports: [
    MeanderawDatabaseAggregatesModule,
    MeanderawDatabasePatternsModule,
    PersistenceDatabaseModule.forRoot({
      entities: [...DATABASE_ENTITIES],
      project: DATABASE_PROJECT,
    }),
    TypeOrmModule.forFeature([...DATABASE_ENTITIES]),
  ],
  providers: [DatabaseService],
})
export class DatabaseModule {}
