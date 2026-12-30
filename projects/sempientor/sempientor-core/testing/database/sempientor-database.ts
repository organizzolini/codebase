import { CheckpointerModule } from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
export const SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** The one value of an insert that returns `id`, or "" when it returns no row. */
export async function insertedId(
  database: DatabaseTestingModule,
  sql: string,
  parameters: unknown[] = [],
): Promise<string> {
  const [row] = await database.dataSource.query<{ id: string }[]>(
    sql,
    parameters,
  );

  return row?.id ?? "";
}

/**
 * Starts a throwaway Postgres built from the migrations, with a checkpointer
 * for graph runs and the modules a test names.
 */
export async function startSempientorDatabase(
  ...imports: NonNullable<
    Parameters<typeof startDatabaseTestingModule>[0]["imports"]
  >
): Promise<DatabaseTestingModule> {
  return startDatabaseTestingModule({
    database: SempientorDatabaseModule,
    entities: [...SEMPIENTOR_DATABASE_ENTITIES],
    extensions: ["vector"],
    imports: [
      CheckpointerModule.forRoot({ project: "sempientor" }),
      ...imports,
    ],
    migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
    project: "sempientor",
  });
}
