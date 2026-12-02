import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { GrammarService } from "../grammar/grammar.service";
import { GrammaticalCombination } from "../grammar/modules/grammatical-combination/grammatical-combination.entity";
import { Subject } from "../subject/modules/subject/subject.entity";
import { SubjectService } from "../subject/subject.service";

import {
  GENERATION_RUN_KINDS,
  GENERATION_RUN_STATUSES,
  LANGUAGE_MODEL_CALL_STAGES,
  LANGUAGE_MODEL_CALL_TIERS,
  RUN_DOCUMENT_KINDS,
  VALIDATION_CRITERIA,
} from "./generation.constants";
import { GenerationService } from "./generation.service";
import { AffirmationValidation } from "./modules/affirmation-validation/affirmation-validation.entity";
import { Affirmation } from "./modules/affirmation/affirmation.entity";
import { GenerationRun } from "./modules/generation-run/generation-run.entity";
import { LanguageModelCall } from "./modules/language-model-call/language-model-call.entity";
import { Model } from "./modules/model/model.entity";
import { RunDocument } from "./modules/run-document/run-document.entity";
import { RunSource } from "./modules/run-source/run-source.entity";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";
const RESTRICT_VIOLATION_CODE = "23001";
const FOREIGN_KEY_VIOLATION_CODE = "23503";
const CHECK_VIOLATION_CODE = "23514";
const INVALID_ENUM_CODE = "22P02";

const UNKNOWN_ID = "00000000-0000-7000-8000-000000000000";

const TABLE_NAMES = [
  "affirmation_validations",
  "affirmations",
  "generation_runs",
  "language_model_calls",
  "models",
  "run_documents",
  "run_sources",
];

let database: DatabaseTestingModule;
let generationService: GenerationService;
let firstCombinationId: string;
let secondCombinationId: string;
let headSubjectId: string;
let neckSubjectId: string;

async function countRows(
  entity: Parameters<typeof database.repository>[0],
): Promise<number> {
  return database.repository(entity).count();
}

/** Runs one statement and returns what the database said, for constraint cases. */
async function runSql(
  statement: string,
  parameters: unknown[] = [],
): Promise<void> {
  await database.dataSource.query(statement, parameters);
}

/** A run with one of everything, as the pipeline would write it, left running. */
async function startFullRun(subjectId: string): Promise<{
  readonly affirmationId: string;
  readonly runId: string;
}> {
  const runId = await generationService.createRun({
    kind: "affirmations",
    subjectId,
  });

  await generationService.addSource(runId, {
    extractor: "readability",
    position: 1,
    text: "The Head is the seat of the senses.",
    title: "Head",
    url: "https://example.test/head",
  });
  await generationService.addDocument(runId, {
    kind: "affirmations",
    text: "# Head",
  });
  await generationService.addCall(runId, {
    inputTokens: 10,
    model: "test/model",
    outputTokens: 5,
    stage: "generate_affirmations",
    temperature: 0.48,
    tier: "creative",
    totalTokens: 15,
  });

  const affirmationId = await generationService.addAffirmation(runId, {
    grammaticalCombinationId: firstCombinationId,
    position: 1,
    text: "I see clearly",
  });

  await generationService.addValidation(affirmationId, {
    attempt: 1,
    criterion: "grammar",
    valid: true,
  });

  return { affirmationId, runId };
}

async function startRun(subjectId = headSubjectId): Promise<string> {
  return generationService.createRun({ kind: "affirmations", subjectId });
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

    it("names the tables in plural snake case", () => {
      const tableNames = database.dataSource.entityMetadatas
        .map(({ tableName }) => tableName)
        .filter((tableName) => TABLE_NAMES.includes(tableName))
        .toSorted();

      expect(tableNames).toStrictEqual(TABLE_NAMES);
    });

    it("stores the kind, status, stage, tier and criterion as Postgres enums holding exactly the constants' values", async () => {
      const enumerations = {
        affirmation_validation_criterion: VALIDATION_CRITERIA,
        generation_run_kind: GENERATION_RUN_KINDS,
        generation_run_status: GENERATION_RUN_STATUSES,
        language_model_call_stage: LANGUAGE_MODEL_CALL_STAGES,
        language_model_call_tier: LANGUAGE_MODEL_CALL_TIERS,
        run_document_kind: RUN_DOCUMENT_KINDS,
      };

      for (const [enumName, values] of Object.entries(enumerations)) {
        const rows: { label: string }[] = await database.dataSource.query(
          `SELECT unnest(enum_range(NULL::"${SCHEMA_NAME}"."${enumName}"))::text AS label`,
        );

        expect(rows.map(({ label }) => label)).toStrictEqual([...values]);
      }
    });
  });

  describe("a full run", () => {
    it("stores the sources, documents, calls, affirmations and validations of a run", async () => {
      const { affirmationId, runId } = await startFullRun(headSubjectId);
      const failedAffirmationId = await generationService.addAffirmation(
        runId,
        {
          grammaticalCombinationId: secondCombinationId,
          position: 1,
          text: "I sees clearly",
        },
      );

      await generationService.addValidation(failedAffirmationId, {
        attempt: 1,
        criterion: "grammar",
        reason: "The verb does not agree with the subject.",
        valid: false,
      });
      await generationService.addValidation(affirmationId, {
        attempt: 1,
        criterion: "subject",
        valid: true,
      });
      await generationService.addCall(runId, {
        inputTokens: 7,
        model: "test/model",
        outputTokens: 3,
        stage: "validate_grammar",
        temperature: 0.06,
        tier: "validator",
        totalTokens: 10,
      });
      await generationService.completeRun(runId);

      const run = await database.repository(GenerationRun).findOneOrFail({
        relations: { subject: true },
        where: { id: runId },
      });

      expect(run).toMatchObject({
        failureMessage: null,
        kind: "affirmations",
        status: "succeeded",
        subject: { slug: "head" },
      });
      expect(run.finishedAt).toBeInstanceOf(Date);
      await expect(
        database.repository(RunSource).findBy({ run: { id: runId } }),
      ).resolves.toMatchObject([
        {
          extractor: "readability",
          position: 1,
          text: "The Head is the seat of the senses.",
          title: "Head",
          url: "https://example.test/head",
        },
      ]);
      await expect(
        database.repository(RunDocument).findBy({ run: { id: runId } }),
      ).resolves.toMatchObject([{ kind: "affirmations", text: "# Head" }]);
      await expect(
        database.repository(LanguageModelCall).find({
          order: { id: "ASC" },
          relations: { model: true },
          where: { run: { id: runId } },
        }),
      ).resolves.toMatchObject([
        {
          inputTokens: 10,
          model: { name: "test/model" },
          outputTokens: 5,
          stage: "generate_affirmations",
          temperature: 0.48,
          tier: "creative",
          totalTokens: 15,
        },
        {
          inputTokens: 7,
          model: { name: "test/model" },
          outputTokens: 3,
          stage: "validate_grammar",
          temperature: 0.06,
          tier: "validator",
          totalTokens: 10,
        },
      ]);
      await expect(
        database.repository(Affirmation).find({
          order: { position: "ASC", text: "ASC" },
          relations: { grammaticalCombination: true },
          where: { run: { id: runId } },
        }),
      ).resolves.toMatchObject([
        {
          grammaticalCombination: { id: firstCombinationId },
          position: 1,
          text: "I see clearly",
        },
        {
          grammaticalCombination: { id: secondCombinationId },
          position: 1,
          text: "I sees clearly",
        },
      ]);
      await expect(
        database.repository(AffirmationValidation).find({
          order: { criterion: "ASC" },
          where: { affirmation: { id: failedAffirmationId } },
        }),
      ).resolves.toMatchObject([
        {
          attempt: 1,
          criterion: "grammar",
          reason: "The verb does not agree with the subject.",
          valid: false,
        },
      ]);
      await expect(
        database
          .repository(AffirmationValidation)
          .findBy({ affirmation: { id: affirmationId } }),
      ).resolves.toMatchObject([
        { reason: null, valid: true },
        { reason: null, valid: true },
      ]);
    });

    it("adds a model once however many calls name it", async () => {
      const runId = await startRun();

      for (const model of ["test/shared", "test/shared", "test/other"]) {
        await generationService.addCall(runId, {
          inputTokens: 1,
          model,
          outputTokens: 1,
          stage: "analyze_sources",
          temperature: 0.12,
          tier: "analytical",
          totalTokens: 2,
        });
      }

      await expect(
        database.repository(Model).countBy({ name: "test/shared" }),
      ).resolves.toBe(1);
      await expect(
        database.repository(Model).countBy({ name: "test/other" }),
      ).resolves.toBe(1);
      await expect(
        database.repository(LanguageModelCall).countBy({ run: { id: runId } }),
      ).resolves.toBe(3);
    });

    it("keeps a semantic run with its semantic document", async () => {
      const runId = await generationService.createRun({
        kind: "semantic",
        subjectId: headSubjectId,
      });

      await generationService.addDocument(runId, {
        kind: "semantic",
        text: "Head: ...",
      });
      await generationService.completeRun(runId);

      await expect(
        database.repository(GenerationRun).findOneByOrFail({ id: runId }),
      ).resolves.toMatchObject({ kind: "semantic", status: "succeeded" });
    });
  });

  describe("a failed run", () => {
    it("stays with its failure and everything stored before it", async () => {
      const { runId } = await startFullRun(neckSubjectId);

      await generationService.failRun(runId, "SearxNG is not running.");

      const run = await database.repository(GenerationRun).findOneByOrFail({
        id: runId,
      });

      expect(run).toMatchObject({
        failureMessage: "SearxNG is not running.",
        status: "failed",
      });
      expect(run.finishedAt).toBeInstanceOf(Date);
      await expect(
        database.repository(RunSource).countBy({ run: { id: runId } }),
      ).resolves.toBe(1);
      await expect(
        database.repository(Affirmation).countBy({ run: { id: runId } }),
      ).resolves.toBe(1);
    });

    it("refuses to finish a run that already finished", async () => {
      const runId = await startRun();

      await generationService.completeRun(runId);

      await expect(
        generationService.failRun(runId, "Too late."),
      ).rejects.toThrow(`The run ${runId} is not a running run.`);
      await expect(generationService.completeRun(runId)).rejects.toThrow(
        `The run ${runId} is not a running run.`,
      );
      await expect(
        database.repository(GenerationRun).findOneByOrFail({ id: runId }),
      ).resolves.toMatchObject({ failureMessage: null, status: "succeeded" });
    });

    it("refuses to finish a run that does not exist", async () => {
      await expect(generationService.completeRun(UNKNOWN_ID)).rejects.toThrow(
        `The run ${UNKNOWN_ID} is not a running run.`,
      );
    });
  });

  describe("a re-run", () => {
    it("creates a second run for the same subject and leaves the first alone", async () => {
      const firstRunId = await startRun(neckSubjectId);

      await generationService.failRun(firstRunId, "The model timed out.");

      const secondRunId = await startRun(neckSubjectId);

      expect(secondRunId).not.toBe(firstRunId);
      await expect(
        database.repository(GenerationRun).findOneByOrFail({ id: firstRunId }),
      ).resolves.toMatchObject({
        failureMessage: "The model timed out.",
        status: "failed",
      });
      await expect(
        database.repository(GenerationRun).findOneByOrFail({ id: secondRunId }),
      ).resolves.toMatchObject({ failureMessage: null, status: "running" });
      await expect(
        database.repository(GenerationRun).find({
          where: { id: secondRunId, subject: { id: neckSubjectId } },
        }),
      ).resolves.toHaveLength(1);
    });
  });

  describe("constraints", () => {
    it("requires a failure message exactly when a run failed", async () => {
      const runId = await startRun();

      await expect(
        runSql(
          `UPDATE "${SCHEMA_NAME}"."generation_runs" SET status = 'failed', finished_at = now() WHERE id = $1`,
          [runId],
        ),
      ).rejects.toMatchObject(violation(CHECK_VIOLATION_CODE));
      await expect(
        runSql(
          `UPDATE "${SCHEMA_NAME}"."generation_runs" SET status = 'succeeded', finished_at = now(), failure_message = 'x' WHERE id = $1`,
          [runId],
        ),
      ).rejects.toMatchObject(violation(CHECK_VIOLATION_CODE));
    });

    it("requires a finish time exactly when a run is no longer running", async () => {
      const runId = await startRun();

      await expect(
        runSql(
          `UPDATE "${SCHEMA_NAME}"."generation_runs" SET status = 'succeeded' WHERE id = $1`,
          [runId],
        ),
      ).rejects.toMatchObject(violation(CHECK_VIOLATION_CODE));
      await expect(
        runSql(
          `UPDATE "${SCHEMA_NAME}"."generation_runs" SET finished_at = now() WHERE id = $1`,
          [runId],
        ),
      ).rejects.toMatchObject(violation(CHECK_VIOLATION_CODE));
    });

    it("refuses a value outside an enumeration", async () => {
      const runId = await startRun();

      await expect(
        runSql(
          `UPDATE "${SCHEMA_NAME}"."generation_runs" SET status = 'paused' WHERE id = $1`,
          [runId],
        ),
      ).rejects.toMatchObject(violation(INVALID_ENUM_CODE));

      await generationService.addCall(runId, {
        inputTokens: 1,
        model: "test/model",
        outputTokens: 1,
        stage: "analyze_sources",
        temperature: 0.1,
        tier: "analytical",
        totalTokens: 2,
      });

      await expect(
        runSql(
          `INSERT INTO "${SCHEMA_NAME}"."language_model_calls" (run_id, model_id, stage, tier, temperature, input_tokens, output_tokens, total_tokens)
           SELECT $1, id, 'analyze_sources', 'wild', 0.1, 1, 1, 2 FROM "${SCHEMA_NAME}"."models" LIMIT 1`,
          [runId],
        ),
      ).rejects.toMatchObject(violation(INVALID_ENUM_CODE));
    });

    it("refuses a run for a subject that does not exist", async () => {
      await expect(
        generationService.createRun({
          kind: "affirmations",
          subjectId: UNKNOWN_ID,
        }),
      ).rejects.toMatchObject(violation(FOREIGN_KEY_VIOLATION_CODE));
    });

    it("refuses rows for a run that does not exist", async () => {
      await expect(
        generationService.addSource(UNKNOWN_ID, {
          extractor: "readability",
          position: 1,
          text: "t",
          title: "t",
          url: "u",
        }),
      ).rejects.toMatchObject(violation(FOREIGN_KEY_VIOLATION_CODE));
      await expect(
        generationService.addDocument(UNKNOWN_ID, {
          kind: "semantic",
          text: "t",
        }),
      ).rejects.toMatchObject(violation(FOREIGN_KEY_VIOLATION_CODE));
      await expect(
        generationService.addCall(UNKNOWN_ID, {
          inputTokens: 1,
          model: "test/model",
          outputTokens: 1,
          stage: "analyze_sources",
          temperature: 0.1,
          tier: "analytical",
          totalTokens: 2,
        }),
      ).rejects.toMatchObject(violation(FOREIGN_KEY_VIOLATION_CODE));
      await expect(
        generationService.addAffirmation(UNKNOWN_ID, {
          grammaticalCombinationId: firstCombinationId,
          position: 1,
          text: "t",
        }),
      ).rejects.toMatchObject(violation(FOREIGN_KEY_VIOLATION_CODE));
    });

    it("keeps a source's position unique within a run and from 1", async () => {
      const runId = await startRun();
      const source = {
        extractor: "readability",
        position: 1,
        text: "t",
        title: "t",
        url: "https://example.test/a",
      };

      await generationService.addSource(runId, source);

      await expect(
        generationService.addSource(runId, source),
      ).rejects.toMatchObject(violation(UNIQUE_VIOLATION_CODE));
      await expect(
        generationService.addSource(runId, { ...source, position: 0 }),
      ).rejects.toMatchObject(violation(CHECK_VIOLATION_CODE));
      await expect(
        generationService.addSource(await startRun(), source),
      ).resolves.toStrictEqual(expect.any(String));
    });

    it("keeps one document of each kind in a run", async () => {
      const runId = await startRun();

      await generationService.addDocument(runId, {
        kind: "source_analysis",
        text: "a",
      });

      await expect(
        generationService.addDocument(runId, {
          kind: "source_analysis",
          text: "b",
        }),
      ).rejects.toMatchObject(violation(UNIQUE_VIOLATION_CODE));
      await expect(
        generationService.addDocument(runId, {
          kind: "document_analysis",
          text: "b",
        }),
      ).resolves.toStrictEqual(expect.any(String));
    });

    it("refuses negative tokens and a temperature outside 0 to 2", async () => {
      const runId = await startRun();
      const call = {
        inputTokens: 1,
        model: "test/model",
        outputTokens: 1,
        stage: "analyze_sources",
        temperature: 0.1,
        tier: "analytical",
        totalTokens: 2,
      } as const;

      for (const invalid of [
        { inputTokens: -1 },
        { outputTokens: -1 },
        { totalTokens: -1 },
        { temperature: 2.5 },
        { temperature: -0.1 },
      ]) {
        await expect(
          generationService.addCall(runId, { ...call, ...invalid }),
        ).rejects.toMatchObject(violation(CHECK_VIOLATION_CODE));
      }
    });

    it("refuses a second model with the same name", async () => {
      await expect(
        database.repository(Model).insert({ name: "test/model" }),
      ).rejects.toMatchObject(violation(UNIQUE_VIOLATION_CODE));
    });

    it("keeps an affirmation's position unique per combination within a run, and a combination real", async () => {
      const runId = await startRun();
      const input = {
        grammaticalCombinationId: firstCombinationId,
        position: 1,
        text: "I rest",
      };

      await generationService.addAffirmation(runId, input);

      await expect(
        generationService.addAffirmation(runId, input),
      ).rejects.toMatchObject(violation(UNIQUE_VIOLATION_CODE));
      await expect(
        generationService.addAffirmation(runId, { ...input, position: 0 }),
      ).rejects.toMatchObject(violation(CHECK_VIOLATION_CODE));
      await expect(
        generationService.addAffirmation(runId, {
          ...input,
          grammaticalCombinationId: UNKNOWN_ID,
          position: 2,
        }),
      ).rejects.toMatchObject(violation(FOREIGN_KEY_VIOLATION_CODE));
      await expect(
        generationService.addAffirmation(runId, {
          ...input,
          grammaticalCombinationId: secondCombinationId,
        }),
      ).resolves.toStrictEqual(expect.any(String));
    });

    it("keeps a verdict unique per affirmation, attempt and criterion, and the attempt from 1", async () => {
      const runId = await startRun();
      const affirmationId = await generationService.addAffirmation(runId, {
        grammaticalCombinationId: firstCombinationId,
        position: 1,
        text: "I rest",
      });
      const verdict = {
        attempt: 1,
        criterion: "grammar",
        valid: true,
      } as const;

      await generationService.addValidation(affirmationId, verdict);

      await expect(
        generationService.addValidation(affirmationId, verdict),
      ).rejects.toMatchObject(violation(UNIQUE_VIOLATION_CODE));
      await expect(
        generationService.addValidation(affirmationId, {
          ...verdict,
          attempt: 0,
        }),
      ).rejects.toMatchObject(violation(CHECK_VIOLATION_CODE));
      await expect(
        generationService.addValidation(affirmationId, {
          ...verdict,
          attempt: 2,
        }),
      ).resolves.toStrictEqual(expect.any(String));
      await expect(
        generationService.addValidation(affirmationId, {
          ...verdict,
          criterion: "subject",
        }),
      ).resolves.toStrictEqual(expect.any(String));
      await expect(
        generationService.addValidation(UNKNOWN_ID, verdict),
      ).rejects.toMatchObject(violation(FOREIGN_KEY_VIOLATION_CODE));
    });

    it("refuses to delete a subject, a combination or a model that a run uses", async () => {
      await startFullRun(headSubjectId);

      await expect(
        runSql(`DELETE FROM "${SCHEMA_NAME}"."subjects" WHERE id = $1`, [
          headSubjectId,
        ]),
      ).rejects.toMatchObject(violation(RESTRICT_VIOLATION_CODE));
      await expect(
        runSql(
          `DELETE FROM "${SCHEMA_NAME}"."grammatical_combinations" WHERE id = $1`,
          [firstCombinationId],
        ),
      ).rejects.toMatchObject(violation(RESTRICT_VIOLATION_CODE));
      await expect(
        runSql(
          `DELETE FROM "${SCHEMA_NAME}"."models" WHERE name = 'test/model'`,
        ),
      ).rejects.toMatchObject(violation(RESTRICT_VIOLATION_CODE));
    });

    it("deletes everything a run stored when the run is deleted", async () => {
      const { affirmationId, runId } = await startFullRun(neckSubjectId);

      await runSql(
        `DELETE FROM "${SCHEMA_NAME}"."generation_runs" WHERE id = $1`,
        [runId],
      );

      await expect(
        database.repository(RunSource).countBy({ run: { id: runId } }),
      ).resolves.toBe(0);
      await expect(
        database.repository(RunDocument).countBy({ run: { id: runId } }),
      ).resolves.toBe(0);
      await expect(
        database.repository(LanguageModelCall).countBy({ run: { id: runId } }),
      ).resolves.toBe(0);
      await expect(
        database.repository(Affirmation).countBy({ id: affirmationId }),
      ).resolves.toBe(0);
      await expect(
        database
          .repository(AffirmationValidation)
          .countBy({ affirmation: { id: affirmationId } }),
      ).resolves.toBe(0);
      await expect(countRows(Model)).resolves.toBeGreaterThan(0);
    });
  });
});
