import { Module } from "@nestjs/common";

import { DatabaseModule as PersistenceDatabaseModule } from "@codebase/persistence";

import {
  DATABASE_ENTITIES,
  ENUMERRANS_DATABASE_MIGRATIONS,
} from "./data-source.constants";
import { DATABASE_PROJECT } from "./database.constants";
import { DatabaseService } from "./database.service";

/**
 * Connects enumerrans to `enumerrans_development`.`enumerrans` as
 * `enumerrans_username` through the shared `PersistenceDatabaseModule.forRoot`.
 * Never synchronizes; applies pending migrations at start under an advisory
 * lock (`nx run enumerrans-db:migration:run` does so by hand).
 *
 * Reads `ENUMERRANS_POSTGRES_*` through `ConfigService`, so the importing
 * application's `ConfigModule` must be global.
 */
@Module({
  controllers: [],
  exports: [DatabaseService],
  imports: [
    PersistenceDatabaseModule.forRoot({
      entities: [...DATABASE_ENTITIES],
      migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
      project: DATABASE_PROJECT,
    }),
  ],
  providers: [DatabaseService],
})
export class DatabaseModule {}
