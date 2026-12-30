import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../src/modules/database/data-source.constants";
import { DatabaseSeedingService } from "../src/modules/database/modules/database-seeding/database-seeding.service";
import { SubjectService } from "../src/modules/subject/subject.service";

import type { SeedingService } from "../src/modules/database/database.types";
import type { SubjectType } from "../src/modules/subject/modules/subject/subject-type.types";
import type { Subject } from "../src/modules/subject/modules/subject/subject.entities";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { Provider, Type } from "@nestjs/common";

/** The entities a testing module registers. */
type TestingEntities = Parameters<
  typeof startDatabaseTestingModule
>[0]["entities"];

/** Starting Postgres and running every migration takes longer than a test. */
export const AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** The error code Postgres gives a value its check constraint refuses. */
export const CHECK_VIOLATION_CODE = "23514";

/** The error code Postgres gives a link to a missing row. */
export const FOREIGN_KEY_VIOLATION_CODE = "23503";

/** The error code Postgres gives a delete of a linked row. */
export const RESTRICT_VIOLATION_CODE = "23001";

/** The schema every table is in. */
export const SCHEMA_NAME = "affirmancy";

/** The error code Postgres gives a repeated value in a unique column. */
export const UNIQUE_VIOLATION_CODE = "23505";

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
  const subjectService = database.module.get(SubjectService);

  return database.dataSource
    .getRepository<Subject>(subjectService.subjectEntityOf(subjectType))
    .findOneByOrFail({ name });
}

/** The id of the row of one table with this name, or an empty string when there is none. */
export async function rowIdNamed(
  database: DatabaseTestingModule,
  tableName: string,
  name: string,
): Promise<string> {
  const rows: { id: string }[] = await database.dataSource.query(
    `SELECT id FROM "${SCHEMA_NAME}"."${tableName}" WHERE name = $1`,
    [name],
  );

  return rows[0]?.id ?? "";
}

/** Seeds through the services in order, in one transaction, as the seed command does. */
export async function seedServices(
  database: DatabaseTestingModule,
  services: readonly Type<SeedingService>[],
): Promise<void> {
  await database.dataSource.transaction(async (entityManager) => {
    for (const service of services) {
      await database.module.get(service).seed(entityManager);
    }
  });
}

/** Every row of the tables, by table and ordered by id, so two snapshots can be compared. */
export async function snapshotTables(
  database: DatabaseTestingModule,
  tableNames: readonly string[],
  columns = "*",
): Promise<unknown[][]> {
  return Promise.all(
    tableNames.map(async (tableName) => {
      const rows: unknown[] = await database.dataSource.query(
        `SELECT ${columns} FROM "${SCHEMA_NAME}"."${tableName}" ORDER BY id`,
      );

      return rows;
    }),
  );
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
