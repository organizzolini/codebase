import {
  ENUMERRANS_DATABASE_ENTITIES,
  ENUMERRANS_DATABASE_MIGRATIONS,
  EnumerransDatabaseModule,
} from "@codebase/enumerrans-db";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { environmentSchema } from "../src/enumerrans-api.constants";

import { ingest } from "./enumerrans-application";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { ModuleMetadata } from "@nestjs/common";

/** The DuckLake copies, as the migration's ingest job names them. */
const ANALYTICAL_TABLES = [
  "numbers",
  "number_tags",
  "tags",
  "tag_edges",
  "tag_trees",
];

/**
 * A database the real ingest filled, and its DuckLake copies the real
 * analytical ingest filled from it.
 */
export async function startNumbersDatabase(
  imports: NonNullable<ModuleMetadata["imports"]>,
): Promise<DatabaseTestingModule> {
  const database = await startDatabaseTestingModule({
    analytical: true,
    database: EnumerransDatabaseModule,
    entities: [...ENUMERRANS_DATABASE_ENTITIES],
    extensions: ["roaringbitmap"],
    imports,
    migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
    project: "enumerrans",
    validate: (config) => environmentSchema.parse(config),
  });

  try {
    await ingest(database.container.environment);
    await ingestAnalyticalData(database);

    return database;
  } catch (error) {
    await database.close();
    throw error;
  }
}

/**
 * Runs the ingest pg_cron runs. A backend that ingested before can lose the
 * commit to a conflict, which a second try reads afresh.
 */
async function ingestAnalyticalData(
  database: DatabaseTestingModule,
): Promise<void> {
  const run = async (): Promise<void> => {
    await database.dataSource.query(
      "call enumerrans_analytical.ingest_analytical_data('enumerrans', $1::text[])",
      [ANALYTICAL_TABLES],
    );
  };

  try {
    await run();
  } catch (error) {
    if (!String(error).includes("Transaction conflict")) {
      throw error;
    }

    await run();
  }
}
