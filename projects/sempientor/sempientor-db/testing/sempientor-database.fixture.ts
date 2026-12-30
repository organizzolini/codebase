import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../src/modules/database/data-source.constants";
import { DatabaseModule } from "../src/modules/database/database.module";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
export const SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** Starts a throwaway Postgres built from the migrations, with every entity registered. */
export async function startSempientorDatabase(): Promise<DatabaseTestingModule> {
  return startDatabaseTestingModule({
    database: DatabaseModule,
    entities: [...DATABASE_ENTITIES],
    extensions: ["vector"],
    migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
    project: "sempientor",
  });
}
