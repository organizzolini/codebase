import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { Migration1796256953485 } from "../../../../../migrations/1796256953485-migration";
import { AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS } from "../../../../../testing/affirmancy-database.fixture";
import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../../../database/data-source.constants";
import { GrammarService } from "../../../grammar/grammar.service";
import { GrammaticalCombination } from "../../../grammar/modules/grammatical-combination/grammatical-combination.entity";
import { Subject } from "../../../subject/modules/subject/subject.entity";
import { SubjectService } from "../../../subject/subject.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

interface AffirmationRow {
  readonly grammatical_combination_id: string;
  readonly position: string;
  readonly subject_id: string;
  readonly text: string;
  readonly thread_id: string;
}

const MIGRATIONS_BEFORE_THE_RUN_TABLES_WERE_DROPPED =
  AFFIRMANCY_DATABASE_MIGRATIONS.filter(
    (migration) => migration !== Migration1796256953485,
  );

let database: DatabaseTestingModule;
let combinationId: string;
let headSubjectId: string;
let neckSubjectId: string;
let headRunId: string;
let neckRunId: string;

/** Inserts one old-shape affirmation with its verdicts, `true` for valid. */
async function insertAffirmation(
  runId: string,
  position: number,
  text: string,
  verdicts: readonly boolean[],
): Promise<void> {
  const rows: { id: string }[] = await database.dataSource.query(
    `INSERT INTO affirmations (grammatical_combination_id, run_id, position, text) VALUES ($1, $2, $3, $4) RETURNING id`,
    [combinationId, runId, position, text],
  );
  const criteria = ["grammar", "subject"];

  for (const [index, valid] of verdicts.entries()) {
    await database.dataSource.query(
      `INSERT INTO affirmation_validations (affirmation_id, attempt, criterion, valid) VALUES ($1, 1, $2, $3)`,
      [rows[0]?.id, criteria[index], valid],
    );
  }
}

/** Inserts one old-shape run and returns its id. */
async function insertRun(subjectId: string): Promise<string> {
  const rows: { id: string }[] = await database.dataSource.query(
    `INSERT INTO generation_runs (kind, status, finished_at, subject_id) VALUES ('affirmations', 'succeeded', now(), $1) RETURNING id`,
    [subjectId],
  );

  return rows[0]?.id ?? "";
}

describe(Migration1796256953485, () => {
  beforeAll(async (): Promise<void> => {
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      migrations: [...MIGRATIONS_BEFORE_THE_RUN_TABLES_WERE_DROPPED],
      project: "affirmancy",
      providers: [SubjectService, GrammarService],
    });
    await database.dataSource.transaction(
      async (entityManager: EntityManager) => {
        await database.module.get(SubjectService).seed(entityManager);
        await database.module.get(GrammarService).seed(entityManager);
        await database.module
          .get(SubjectService)
          .seedSubjects(entityManager, "body-region", [
            { name: "Head", order: 1, slug: "head" },
            { name: "Neck", order: 2, slug: "neck" },
          ]);
      },
    );

    const combination = await database
      .repository(GrammaticalCombination)
      .find({ order: { id: "ASC" }, take: 1 });

    combinationId = combination[0]?.id ?? "";
    const headSubject = await database
      .repository(Subject)
      .findOneByOrFail({ slug: "head" });
    const neckSubject = await database
      .repository(Subject)
      .findOneByOrFail({ slug: "neck" });

    headSubjectId = headSubject.id;
    neckSubjectId = neckSubject.id;
    headRunId = await insertRun(headSubjectId);
    neckRunId = await insertRun(neckSubjectId);
    await insertAffirmation(headRunId, 1, "I see clearly", [true, true]);
    await insertAffirmation(headRunId, 2, "I see badly", [true, false]);
    await insertAffirmation(headRunId, 3, "I was never checked", []);
    await insertAffirmation(headRunId, 4, "I look with care", [true, true]);
    await insertAffirmation(neckRunId, 1, "I turn freely", [true, true]);
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  it("keeps only the passed affirmations, taking the run id as the thread id and the run's subject", async () => {
    const queryRunner = database.dataSource.createQueryRunner();

    try {
      await new Migration1796256953485().up(queryRunner);
    } finally {
      await queryRunner.release();
    }

    const rows: AffirmationRow[] = await database.dataSource.query(
      `SELECT grammatical_combination_id, position, subject_id, text, thread_id FROM affirmations ORDER BY text`,
    );

    expect(rows).toStrictEqual([
      {
        grammatical_combination_id: combinationId,
        position: "4",
        subject_id: headSubjectId,
        text: "I look with care",
        thread_id: headRunId,
      },
      {
        grammatical_combination_id: combinationId,
        position: "1",
        subject_id: headSubjectId,
        text: "I see clearly",
        thread_id: headRunId,
      },
      {
        grammatical_combination_id: combinationId,
        position: "1",
        subject_id: neckSubjectId,
        text: "I turn freely",
        thread_id: neckRunId,
      },
    ]);
  });

  it("drops the run tables and returns the schema to what the entities describe", async () => {
    const tables: { table_name: string }[] = await database.dataSource.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'affirmancy' AND table_name = ANY($1)`,
      [["generation_runs", "run_sources", "models"]],
    );
    const pending = await database.dataSource.driver
      .createSchemaBuilder()
      .log();

    expect(tables).toStrictEqual([]);
    expect(pending.upQueries.map(({ query }) => query)).toStrictEqual([]);
  });

  it("reverts to the run tables, one run per thread, with the stored affirmations valid", async () => {
    const queryRunner = database.dataSource.createQueryRunner();

    try {
      await new Migration1796256953485().down(queryRunner);
    } finally {
      await queryRunner.release();
    }

    const runs: { id: string; subject_id: string }[] =
      await database.dataSource.query(
        `SELECT id, subject_id FROM generation_runs ORDER BY id`,
      );
    const verdicts: { count: string }[] = await database.dataSource.query(
      `SELECT count(*) FROM affirmation_validations WHERE valid`,
    );
    const rows: { run_id: string }[] = await database.dataSource.query(
      `SELECT run_id FROM affirmations ORDER BY text`,
    );

    expect(
      runs.toSorted((first, second) => first.id.localeCompare(second.id)),
    ).toStrictEqual(
      [
        { id: headRunId, subject_id: headSubjectId },
        { id: neckRunId, subject_id: neckSubjectId },
      ].toSorted((first, second) => first.id.localeCompare(second.id)),
    );
    expect(verdicts[0]?.count).toBe("6");
    expect(rows.map(({ run_id: runId }) => runId)).toStrictEqual([
      headRunId,
      headRunId,
      neckRunId,
    ]);
  });
});
