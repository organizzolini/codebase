import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../../../testing/affirmancy-database.fixture";
import { Color } from "../../../subject/modules/subject/modules/element/modules/color/color.entities";
import { SUBJECT_TYPES } from "../../../subject/subject.constants";
import { SubjectService } from "../../../subject/subject.service";
import { GrammarService } from "../../grammar.service";
import { Grammar } from "../grammar/grammar.entities";

import { GenerationService } from "./generation.service";
import { Affirmation } from "./modules/affirmation/affirmation.entities";

import type { SubjectReference } from "../../../subject/modules/subject/subject-type.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";
const RESTRICT_VIOLATION_CODE = "23001";
const FOREIGN_KEY_VIOLATION_CODE = "23503";
const CHECK_VIOLATION_CODE = "23514";
const UNDEFINED_OBJECT_CODE = "42704";
const INVALID_ENUM_VALUE_CODE = "22P02";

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
let firstGrammarId: string;
let secondGrammarId: string;
let redSubject: SubjectReference;
let blueSubject: SubjectReference;

/** The texts a run stored for a grammar, in rank order. */
async function textsOf(threadId: string, grammarId: string): Promise<string[]> {
  const rows = await database.repository(Affirmation).find({
    order: { rank: "ASC" },
    where: { grammar: { id: grammarId }, threadId },
  });

  return rows.map(({ text }) => text);
}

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
        await database.module.get(GrammarService).seed(entityManager);
        await database.module
          .get(SubjectService)
          .seedSubjects(entityManager, { entity: Color }, [
            { emoji: "❤️", name: "Red", rank: 1, slug: "red" },
            { emoji: "💙", name: "Blue", rank: 2, slug: "blue" },
          ]);
      },
    );

    const grammars = await database
      .repository(Grammar)
      .find({ order: { id: "ASC" }, take: 2 });

    firstGrammarId = grammars[0]?.id ?? "";
    secondGrammarId = grammars[1]?.id ?? "";
    const red = await database
      .repository(Color)
      .findOneByOrFail({ slug: "red" });
    const blue = await database
      .repository(Color)
      .findOneByOrFail({ slug: "blue" });

    redSubject = { subjectId: red.id, subjectType: "color" };
    blueSubject = { subjectId: blue.id, subjectType: "color" };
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

    it("has a thread id and a subject id with no foreign key, and a grammar foreign key", async () => {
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
      ).toStrictEqual(["grammar_id"]);
    });
  });

  describe("adding affirmations", () => {
    it("stores a grammar's passing affirmations at ranks from 1, in order", async () => {
      const threadId = randomUUID();

      const ids = await generationService.addAffirmations(
        redSubject,
        threadId,
        {
          grammarId: firstGrammarId,
          texts: ["I see clearly", "I look with care", "I notice"],
        },
      );

      expect(ids).toHaveLength(3);

      const rows = await database
        .repository(Affirmation)
        .find({ order: { rank: "ASC" }, where: { threadId } });

      expect(rows.map(({ id }) => id)).toStrictEqual(ids);
      expect(rows.map(({ rank }) => rank)).toStrictEqual([1, 2, 3]);
      expect(rows.map(({ text }) => text)).toStrictEqual([
        "I see clearly",
        "I look with care",
        "I notice",
      ]);
    });

    it("keeps the texts of each run and grammar apart", async () => {
      const threadId = randomUUID();

      await generationService.addAffirmations(redSubject, threadId, {
        grammarId: firstGrammarId,
        texts: ["I rest", "I breathe"],
      });
      await generationService.addAffirmations(redSubject, threadId, {
        grammarId: secondGrammarId,
        texts: ["We rest"],
      });
      await generationService.addAffirmations(blueSubject, randomUUID(), {
        grammarId: firstGrammarId,
        texts: ["Another run"],
      });

      await expect(textsOf(threadId, firstGrammarId)).resolves.toStrictEqual([
        "I rest",
        "I breathe",
      ]);
      await expect(textsOf(threadId, secondGrammarId)).resolves.toStrictEqual([
        "We rest",
      ]);
    });

    it("stores nothing for a grammar with no passing affirmation", async () => {
      await expect(
        generationService.addAffirmations(redSubject, randomUUID(), {
          grammarId: firstGrammarId,
          texts: [],
        }),
      ).resolves.toStrictEqual([]);
    });

    it("keeps a thread id that no table knows, since it names a checkpoint thread", async () => {
      await expect(
        generationService.addAffirmations(redSubject, randomUUID(), {
          grammarId: firstGrammarId,
          texts: ["I begin"],
        }),
      ).resolves.toHaveLength(1);
    });
  });

  describe("updating text", () => {
    it("changes only the text of one affirmation, keeping its rank and order", async () => {
      const threadId = randomUUID();
      const ids = await generationService.addAffirmations(
        redSubject,
        threadId,
        {
          grammarId: firstGrammarId,
          texts: ["I see clearly", "I look with care", "I notice"],
        },
      );

      await generationService.updateText(ids[1] ?? "", "I look with kindness");

      await expect(textsOf(threadId, firstGrammarId)).resolves.toStrictEqual([
        "I see clearly",
        "I look with kindness",
        "I notice",
      ]);

      const rows = await database
        .repository(Affirmation)
        .find({ order: { rank: "ASC" }, where: { threadId } });

      expect(rows.map(({ id }) => id)).toStrictEqual(ids);
      expect(rows.map(({ rank }) => rank)).toStrictEqual([1, 2, 3]);
    });
  });

  describe("constraints", () => {
    it("keeps an affirmation's rank unique per grammar within a run", async () => {
      const threadId = randomUUID();
      const input = {
        grammarId: firstGrammarId,
        texts: ["I rest"],
      };

      await generationService.addAffirmations(redSubject, threadId, input);

      await expect(
        generationService.addAffirmations(redSubject, threadId, input),
      ).rejects.toMatchObject(violation(UNIQUE_VIOLATION_CODE));
      await expect(
        generationService.addAffirmations(redSubject, threadId, {
          ...input,
          grammarId: secondGrammarId,
        }),
      ).resolves.toHaveLength(1);
      await expect(
        generationService.addAffirmations(redSubject, randomUUID(), input),
      ).resolves.toHaveLength(1);
    });

    it("refuses a rank below 1", async () => {
      await expect(
        database.dataSource.query(
          `INSERT INTO affirmations (grammar_id, subject_type, subject_id, thread_id, rank, text) VALUES ($1, 'color', $2, $3, 0, 'I rest')`,
          [firstGrammarId, redSubject.subjectId, randomUUID()],
        ),
      ).rejects.toMatchObject(violation(CHECK_VIOLATION_CODE));
    });

    it("refuses a subject type no subject table has", async () => {
      await expect(
        database.dataSource.query(
          `INSERT INTO affirmations (grammar_id, subject_type, subject_id, thread_id, rank, text) VALUES ($1, 'no-such-type', $2, $3, 1, 'I rest')`,
          [firstGrammarId, redSubject.subjectId, randomUUID()],
        ),
      ).rejects.toMatchObject(violation(INVALID_ENUM_VALUE_CODE));
    });

    it("builds the subject type enum from exactly the subject types, in order", async () => {
      const labels: { enumlabel: string }[] = await database.dataSource.query(
        `SELECT enumlabel FROM pg_enum
          JOIN pg_type ON pg_type.oid = pg_enum.enumtypid
          JOIN pg_namespace ON pg_namespace.oid = pg_type.typnamespace
          WHERE pg_namespace.nspname = $1 AND pg_type.typname = 'affirmation_subject_type'
          ORDER BY pg_enum.enumsortorder`,
        [SCHEMA_NAME],
      );

      expect(labels.map(({ enumlabel }) => enumlabel)).toStrictEqual([
        ...SUBJECT_TYPES,
      ]);
    });

    it("accepts every subject type", async () => {
      for (const subjectType of SUBJECT_TYPES) {
        await database.dataSource.query(
          `INSERT INTO affirmations (grammar_id, subject_type, subject_id, thread_id, rank, text) VALUES ($1, $2, $3, $4, 1, 'I rest')`,
          [firstGrammarId, subjectType, redSubject.subjectId, randomUUID()],
        );
      }

      const counts: { total: number }[] = await database.dataSource.query(
        `SELECT count(DISTINCT subject_type)::int AS total FROM affirmations WHERE subject_type = ANY($1::affirmation_subject_type[]) AND text = 'I rest'`,
        [[...SUBJECT_TYPES]],
      );

      expect(counts).toStrictEqual([{ total: SUBJECT_TYPES.length }]);
    });

    it("refuses a subject that its table does not hold, since the service checks what no foreign key can", async () => {
      await expect(
        generationService.addAffirmations(
          { subjectId: UNKNOWN_ID, subjectType: "color" },
          randomUUID(),
          { grammarId: firstGrammarId, texts: ["I rest"] },
        ),
      ).rejects.toThrow(`There is no color with the id ${UNKNOWN_ID}.`);
      await expect(
        generationService.addAffirmations(
          { subjectId: redSubject.subjectId, subjectType: "tarot-card" },
          randomUUID(),
          { grammarId: firstGrammarId, texts: ["I rest"] },
        ),
      ).rejects.toThrow(
        `There is no tarot-card with the id ${redSubject.subjectId}.`,
      );
    });

    it("refuses a grammar that does not exist", async () => {
      await expect(
        generationService.addAffirmations(redSubject, randomUUID(), {
          grammarId: UNKNOWN_ID,
          texts: ["I rest"],
        }),
      ).rejects.toMatchObject(violation(FOREIGN_KEY_VIOLATION_CODE));
    });

    it("refuses to delete a grammar that an affirmation uses", async () => {
      await generationService.addAffirmations(redSubject, randomUUID(), {
        grammarId: secondGrammarId,
        texts: ["I stay"],
      });

      await expect(
        database.dataSource.query(`DELETE FROM grammars WHERE id = $1`, [
          secondGrammarId,
        ]),
      ).rejects.toMatchObject(violation(RESTRICT_VIOLATION_CODE));
    });
  });
});
