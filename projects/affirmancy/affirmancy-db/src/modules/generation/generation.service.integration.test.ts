import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { GrammarService } from "../grammar/grammar.service";
import { GrammaticalCombination } from "../grammar/modules/grammatical-combination/grammatical-combination.entity";
import { Subject } from "../subject/modules/subject/subject.entity";
import { SubjectService } from "../subject/subject.service";

import { GenerationService } from "./generation.service";
import { Affirmation } from "./modules/affirmation/affirmation.entity";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";
const RESTRICT_VIOLATION_CODE = "23001";
const FOREIGN_KEY_VIOLATION_CODE = "23503";
const CHECK_VIOLATION_CODE = "23514";
const UNDEFINED_OBJECT_CODE = "42704";

const UNKNOWN_ID = "00000000-0000-7000-8000-000000000000";

const REMOVED_TABLE_NAMES = [
  "affirmation_validations",
  "generation_runs",
  "language_model_calls",
  "models",
  "run_documents",
  "run_sources",
];

const REMOVED_ENUM_NAMES = [
  "affirmation_validation_criterion",
  "generation_run_kind",
  "generation_run_status",
  "language_model_call_stage",
  "language_model_call_tier",
  "run_document_kind",
];

let database: DatabaseTestingModule;
let generationService: GenerationService;
let firstCombinationId: string;
let secondCombinationId: string;
let headSubjectId: string;
let neckSubjectId: string;

/** The error the database raised, for the code of the violated constraint. */
function violation(code: string): { driverError: { code: string } } {
  return { driverError: { code } };
}

describe(GenerationService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [GenerationService, GrammarService],
    });
    generationService = database.module.get(GenerationService);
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

    const combinations = await database
      .repository(GrammaticalCombination)
      .find({ order: { id: "ASC" }, take: 2 });

    firstCombinationId = combinations[0]?.id ?? "";
    secondCombinationId = combinations[1]?.id ?? "";
    const headSubject = await database
      .repository(Subject)
      .findOneByOrFail({ slug: "head" });
    const neckSubject = await database
      .repository(Subject)
      .findOneByOrFail({ slug: "neck" });

    headSubjectId = headSubject.id;
    neckSubjectId = neckSubject.id;
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  describe("schema", () => {
    it("builds the schema from the migrations alone, leaving nothing for the entities to change", async () => {
      const pending = await database.dataSource.driver
        .createSchemaBuilder()
        .log();

      expect(pending.upQueries.map(({ query }) => query)).toStrictEqual([]);
    });

    it("keeps the affirmations table and drops the run tables and their enumerations", async () => {
      const tables: { table_name: string }[] = await database.dataSource.query(
        `SELECT table_name FROM information_schema.tables WHERE table_schema = $1`,
        [SCHEMA_NAME],
      );
      const tableNames = tables.map(({ table_name: tableName }) => tableName);

      expect(tableNames).toContain("affirmations");

      for (const removedTableName of REMOVED_TABLE_NAMES) {
        expect(tableNames).not.toContain(removedTableName);
      }

      for (const removedEnumName of REMOVED_ENUM_NAMES) {
        await expect(
          database.dataSource.query(
            `SELECT NULL::${SCHEMA_NAME}.${removedEnumName}`,
          ),
        ).rejects.toMatchObject(violation(UNDEFINED_OBJECT_CODE));
      }
    });

    it("has a thread id with no foreign key and a subject foreign key", async () => {
      const foreignKeys: { column_name: string }[] =
        await database.dataSource.query(
          `SELECT kcu.column_name
           FROM information_schema.table_constraints AS tc
           JOIN information_schema.key_column_usage AS kcu
             ON kcu.constraint_name = tc.constraint_name AND kcu.table_schema = tc.table_schema
           WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = $1 AND tc.table_name = 'affirmations'`,
          [SCHEMA_NAME],
        );

      expect(
        foreignKeys.map(({ column_name: columnName }) => columnName).toSorted(),
      ).toStrictEqual(["grammatical_combination_id", "subject_id"]);
    });
  });

  describe("adding affirmations", () => {
    it("stores a combination's passing affirmations at positions from 1, in order", async () => {
      const threadId = randomUUID();

      const ids = await generationService.addAffirmations(
        headSubjectId,
        threadId,
        {
          grammaticalCombinationId: firstCombinationId,
          texts: ["I see clearly", "I look with care", "I notice"],
        },
      );

      expect(ids).toHaveLength(3);

      const rows = await database
        .repository(Affirmation)
        .find({ order: { position: "ASC" }, where: { threadId } });

      expect(rows.map(({ id }) => id)).toStrictEqual(ids);
      expect(rows.map(({ position }) => position)).toStrictEqual([1, 2, 3]);
      expect(rows.map(({ text }) => text)).toStrictEqual([
        "I see clearly",
        "I look with care",
        "I notice",
      ]);
    });

    it("reads back a run's texts for one combination, leaving the others out", async () => {
      const threadId = randomUUID();

      await generationService.addAffirmations(headSubjectId, threadId, {
        grammaticalCombinationId: firstCombinationId,
        texts: ["I rest", "I breathe"],
      });
      await generationService.addAffirmations(headSubjectId, threadId, {
        grammaticalCombinationId: secondCombinationId,
        texts: ["We rest"],
      });
      await generationService.addAffirmations(neckSubjectId, randomUUID(), {
        grammaticalCombinationId: firstCombinationId,
        texts: ["Another run"],
      });

      await expect(
        generationService.findTexts(threadId, firstCombinationId),
      ).resolves.toStrictEqual(["I rest", "I breathe"]);
      await expect(
        generationService.findTexts(threadId, secondCombinationId),
      ).resolves.toStrictEqual(["We rest"]);
    });

    it("stores nothing for a combination with no passing affirmation", async () => {
      await expect(
        generationService.addAffirmations(headSubjectId, randomUUID(), {
          grammaticalCombinationId: firstCombinationId,
          texts: [],
        }),
      ).resolves.toStrictEqual([]);
    });

    it("keeps a thread id that no table knows, since it names a checkpoint thread", async () => {
      await expect(
        generationService.addAffirmations(headSubjectId, randomUUID(), {
          grammaticalCombinationId: firstCombinationId,
          texts: ["I begin"],
        }),
      ).resolves.toHaveLength(1);
    });
  });

  describe("constraints", () => {
    it("keeps an affirmation's position unique per combination within a run", async () => {
      const threadId = randomUUID();
      const input = {
        grammaticalCombinationId: firstCombinationId,
        texts: ["I rest"],
      };

      await generationService.addAffirmations(headSubjectId, threadId, input);

      await expect(
        generationService.addAffirmations(headSubjectId, threadId, input),
      ).rejects.toMatchObject(violation(UNIQUE_VIOLATION_CODE));
      await expect(
        generationService.addAffirmations(headSubjectId, threadId, {
          ...input,
          grammaticalCombinationId: secondCombinationId,
        }),
      ).resolves.toHaveLength(1);
      await expect(
        generationService.addAffirmations(headSubjectId, randomUUID(), input),
      ).resolves.toHaveLength(1);
    });

    it("refuses a position below 1", async () => {
      await expect(
        database.dataSource.query(
          `INSERT INTO affirmations (grammatical_combination_id, subject_id, thread_id, position, text) VALUES ($1, $2, $3, 0, 'I rest')`,
          [firstCombinationId, headSubjectId, randomUUID()],
        ),
      ).rejects.toMatchObject(violation(CHECK_VIOLATION_CODE));
    });

    it("refuses a subject or a combination that does not exist", async () => {
      await expect(
        generationService.addAffirmations(UNKNOWN_ID, randomUUID(), {
          grammaticalCombinationId: firstCombinationId,
          texts: ["I rest"],
        }),
      ).rejects.toMatchObject(violation(FOREIGN_KEY_VIOLATION_CODE));
      await expect(
        generationService.addAffirmations(headSubjectId, randomUUID(), {
          grammaticalCombinationId: UNKNOWN_ID,
          texts: ["I rest"],
        }),
      ).rejects.toMatchObject(violation(FOREIGN_KEY_VIOLATION_CODE));
    });

    it("refuses to delete a subject or a combination that an affirmation uses", async () => {
      await generationService.addAffirmations(headSubjectId, randomUUID(), {
        grammaticalCombinationId: secondCombinationId,
        texts: ["I stay"],
      });

      await expect(
        database.dataSource.query(`DELETE FROM subjects WHERE id = $1`, [
          headSubjectId,
        ]),
      ).rejects.toMatchObject(violation(RESTRICT_VIOLATION_CODE));
      await expect(
        database.dataSource.query(
          `DELETE FROM grammatical_combinations WHERE id = $1`,
          [secondCombinationId],
        ),
      ).rejects.toMatchObject(violation(RESTRICT_VIOLATION_CODE));
    });
  });
});
