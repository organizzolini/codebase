import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import {
  seedMorpheme,
  seedReading,
  seedSurvey,
} from "../../../../../../../testing/coinage-readings";

import { ImportReviewModule } from "./import-review.module";
import { ImportReviewService } from "./import-review.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** One marked-up section: its reading id, decision and definition. */
interface Mark {
  readonly decision: string;
  readonly definition?: string;
  readonly form: string;
  readonly id: string;
}

/** A review file of the given sections, as an export names them. */
function reviewOf(surveyId: string, marks: readonly Mark[]): string {
  return [
    "# Candidate review (sempientor-review 1)",
    "",
    `- Survey: ${surveyId}`,
    "",
    ...marks.flatMap((mark, index) => [
      `## ${index + 1}. ${mark.form}`,
      "",
      `- Candidate: ${mark.id}`,
      `- Decision: ${mark.decision}`,
      `- Definition: ${mark.definition ?? ""}`,
      "",
    ]),
  ].join("\n");
}

describe(ImportReviewService, () => {
  let database: DatabaseTestingModule;
  let service: ImportReviewService;
  let surveyId: string;
  let unPrefix: string;

  /** Reads one reading's decision and definition back. */
  async function stored(
    id: string,
  ): Promise<{ definition: null | string; reviewDecision: null | string }> {
    const [row] = await database.dataSource.query<
      { definition: null | string; reviewDecision: null | string }[]
    >(
      `select review_decision as "reviewDecision", definition
         from coinage_readings where id = $1`,
      [id],
    );

    return row ?? { definition: null, reviewDecision: null };
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [ImportReviewModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ImportReviewService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table coinage_reading_parts, coinage_readings, surveys, morpheme_forms, words cascade",
    );
    surveyId = await seedSurvey(database.dataSource, "import");
    unPrefix = await seedMorpheme(database.dataSource, "un", "prefix");
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("records an approval and its definition on the reading", async () => {
    expect.hasAssertions();

    const id = await seedReading(database.dataSource, {
      form: "unnew",
      parts: [{ morphemeId: unPrefix }],
      surveyId,
    });
    const summary = await service.importReview({
      text: reviewOf(surveyId, [
        { decision: "approved", definition: "Not new.", form: "unnew", id },
      ]),
    });

    await expect(stored(id)).resolves.toStrictEqual({
      definition: "Not new.",
      reviewDecision: "approved",
    });
    expect(summary.approved).toStrictEqual({ unchanged: 0, updated: 1 });
    expect(summary.changed).toBe(true);
  });

  it("changes nothing when the same file is imported again", async () => {
    expect.hasAssertions();

    const id = await seedReading(database.dataSource, {
      form: "unnew",
      parts: [{ morphemeId: unPrefix }],
      surveyId,
    });
    const text = reviewOf(surveyId, [
      { decision: "approved", definition: "Not new.", form: "unnew", id },
    ]);

    await service.importReview({ text });
    const again = await service.importReview({ text });

    expect(again.approved).toStrictEqual({ unchanged: 1, updated: 0 });
    expect(again.changed).toBe(false);
  });

  it("keeps a recorded definition when an approval leaves its definition blank", async () => {
    expect.hasAssertions();

    const id = await seedReading(database.dataSource, {
      definition: "Not new.",
      form: "unnew",
      parts: [{ morphemeId: unPrefix }],
      reviewDecision: "approved",
      surveyId,
    });

    await service.importReview({
      text: reviewOf(surveyId, [
        { decision: "approved", definition: "", form: "unnew", id },
      ]),
    });

    await expect(stored(id)).resolves.toStrictEqual({
      definition: "Not new.",
      reviewDecision: "approved",
    });
  });

  it("reports an approval with no definition as awaiting one", async () => {
    expect.hasAssertions();

    const id = await seedReading(database.dataSource, {
      form: "unnew",
      parts: [{ morphemeId: unPrefix }],
      surveyId,
    });
    const summary = await service.importReview({
      text: reviewOf(surveyId, [{ decision: "approved", form: "unnew", id }]),
    });

    expect(summary.awaitingDefinition).toStrictEqual([
      { candidateId: id, form: "unnew", row: 1 },
    ]);
    await expect(stored(id)).resolves.toStrictEqual({
      definition: null,
      reviewDecision: "approved",
    });
  });

  it("records a rejection and skips a pending decision", async () => {
    expect.hasAssertions();

    const rejected = await seedReading(database.dataSource, {
      form: "unnew",
      parts: [{ morphemeId: unPrefix }],
      surveyId,
    });
    const pending = await seedReading(database.dataSource, {
      form: "unold",
      parts: [{ morphemeId: unPrefix }],
      surveyId,
    });
    const summary = await service.importReview({
      text: reviewOf(surveyId, [
        { decision: "rejected", form: "unnew", id: rejected },
        { decision: "pending", form: "unold", id: pending },
      ]),
    });

    await expect(stored(rejected)).resolves.toStrictEqual({
      definition: null,
      reviewDecision: "rejected",
    });
    await expect(stored(pending)).resolves.toStrictEqual({
      definition: null,
      reviewDecision: null,
    });
    expect(summary.rejected).toStrictEqual({ unchanged: 0, updated: 1 });
    expect(summary.skipped).toBe(1);
  });

  it("reports a reading that is missing or in another survey, and imports the rest", async () => {
    expect.hasAssertions();

    const other = await seedSurvey(database.dataSource, "other");
    const foreign = await seedReading(database.dataSource, {
      form: "unnew",
      parts: [{ morphemeId: unPrefix }],
      surveyId: other,
    });
    const good = await seedReading(database.dataSource, {
      form: "unold",
      parts: [{ morphemeId: unPrefix }],
      surveyId,
    });
    const missing = "00000000-0000-4000-8000-000000000000";
    const summary = await service.importReview({
      text: reviewOf(surveyId, [
        { decision: "approved", definition: "A", form: "unnew", id: foreign },
        { decision: "approved", definition: "B", form: "gone", id: missing },
        { decision: "approved", definition: "C", form: "unold", id: good },
      ]),
    });

    expect(summary.errors.map(({ message }) => message)).toStrictEqual([
      `Reading ${foreign} is not in survey ${surveyId}`,
      `Reading ${missing} does not exist`,
    ]);
    await expect(stored(good)).resolves.toStrictEqual({
      definition: "C",
      reviewDecision: "approved",
    });
  });
});
