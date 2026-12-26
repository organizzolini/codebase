import { Module } from "@nestjs/common";

import { DatabaseModule as PersistenceDatabaseModule } from "@codebase/persistence";

import {
  DATABASE_ENTITIES,
  LEXICO_DATABASE_MIGRATIONS,
} from "./data-source.constants";
import { DATABASE_PROJECT } from "./database.constants";
import { DatabaseService } from "./database.service";

/**
 * Connects lexico to `lexico_development`.`lexico` as `lexico_username`, the
 * way every database-backed project does, through the shared
 * `PersistenceDatabaseModule.forRoot` and lexico's pluralizing naming
 * strategy. Never synchronizes; applies pending migrations at start under an
 * advisory lock.
 *
 * Reads `LEXICO_POSTGRES_*` through `ConfigService`, so the importing
 * application's `ConfigModule` must be global.
 */
@Module({
  controllers: [],
  exports: [DatabaseService, PersistenceDatabaseModule],
  imports: [
    PersistenceDatabaseModule.forRoot({
      entities: [...DATABASE_ENTITIES],
      migrations: [...LEXICO_DATABASE_MIGRATIONS],
      project: DATABASE_PROJECT,
    }),
  ],
  providers: [DatabaseService],
})
export class DatabaseModule {}
