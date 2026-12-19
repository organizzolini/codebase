import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../src/modules/database/data-source.constants";
import { DatabaseSeedingService } from "../src/modules/database/modules/database-seeding/database-seeding.service";
import { subjectEntityOf } from "../src/modules/subject/modules/subject/subject.utilities";
import { SubjectService } from "../src/modules/subject/subject.service";

import type { SubjectType } from "../src/modules/subject/modules/subject/subject-type.types";
import type { Subject } from "../src/modules/subject/modules/subject/subject.entities";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { Provider } from "@nestjs/common";

/** The entities a testing module registers. */
type TestingEntities = Parameters<
  typeof startDatabaseTestingModule
>[0]["entities"];

/** Starting Postgres and running every migration takes longer than a test. */
export const AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** What a test adds to the shared database. */
export interface AffirmancyDatabaseOptions {
  /** Entities beyond `DATABASE_ENTITIES`, such as a test-only lookup table. */
  readonly extraEntities?: TestingEntities;
  /** Providers beyond `SubjectService`, such as a subject kind's own seeding service. */
  readonly extraProviders?: readonly Provider[];
}

/** Reads the subject of one type by its name, throwing when there is none. */
export async function findSubjectNamed(
  database: DatabaseTestingModule,
  subjectType: SubjectType,
  name: string,
): Promise<Subject> {
  return database.dataSource
    .getRepository<Subject>(subjectEntityOf(subjectType))
    .findOneByOrFail({ name });
}

/**
 * Starts a throwaway Postgres built from the migrations, with every entity
 * registered and `SubjectService` resolvable.
 */
export async function startAffirmancyDatabase({
  extraEntities = [],
  extraProviders = [],
}: AffirmancyDatabaseOptions = {}): Promise<DatabaseTestingModule> {
  return startDatabaseTestingModule({
    entities: [...DATABASE_ENTITIES, ...extraEntities],
    migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
    project: "affirmancy",
    providers: [DatabaseSeedingService, SubjectService, ...extraProviders],
  });
}
