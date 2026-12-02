import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../src/modules/database/data-source.constants";
import { SubjectService } from "../src/modules/subject/subject.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { Provider } from "@nestjs/common";

/** The entities a testing module registers. */
type TestingEntities = Parameters<
  typeof startDatabaseTestingModule
>[0]["entities"];

/** Starting Postgres and running every migration takes longer than a test. */
export const AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** What a test adds to the database every subject and lookup test shares. */
export interface AffirmancyDatabaseOptions {
  /** Entities beyond `DATABASE_ENTITIES`, such as a test-only lookup table. */
  readonly extraEntities?: TestingEntities;
  /** Providers beyond `SubjectService`, such as a category's own seeding service. */
  readonly extraProviders?: readonly Provider[];
}

/**
 * Starts a throwaway Postgres built from the project's migrations, with every
 * entity registered and `SubjectService` resolvable through `database.module`.
 * Subject and lookup tests start from this and seed through `SubjectService`.
 */
export async function startAffirmancyDatabase({
  extraEntities = [],
  extraProviders = [],
}: AffirmancyDatabaseOptions = {}): Promise<DatabaseTestingModule> {
  return startDatabaseTestingModule({
    entities: [...DATABASE_ENTITIES, ...extraEntities],
    migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
    project: "affirmancy",
    providers: [SubjectService, ...extraProviders],
  });
}
