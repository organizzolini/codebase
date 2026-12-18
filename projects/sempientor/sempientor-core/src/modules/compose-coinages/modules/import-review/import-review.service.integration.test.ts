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
} from "../../../../../testing/surveys/coinages";

import { ImportReviewModule } from "./import-review.module";
import { ImportReviewService } from "./import-review.service";
import { ExportCoinagesModule } from "./modules/export-coinages/export-coinages.module";
import { ExportCoinagesService } from "./modules/export-coinages/export-coinages.service";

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

/** The export's text with one reading's decision, and its definition when given, set as a reviewer sets them. */
function markExport(
  text: string,
  form: string,
  decision: string,
  definition?: string,
): string {
  const lines = text.split("\n");
  const start = lines.findIndex((line) =>
    new RegExp(String.raw`^## \d+\. ${form}$`, "u").test(line),
  );
  let index = start + 1;

  while (index < lines.length && !lines[index]?.startsWith("## ")) {
    if (lines[index]?.startsWith("- Decision:")) {
      lines[index] = `- Decision: ${decision}`;
    }

    if (lines[index]?.startsWith("- Definition:") && definition !== undefined) {
      const [first = "", ...rest] = definition.split("\n");

      lines.splice(index, 1, `- Definition: ${first}`, ...rest);

      break;
    }

    index += 1;
  }

  return lines.join("\n");
}

/** A review file of the given sections, as an export names them. */
function reviewOf(surveyId: string, marks: readonly Mark[]): string {
  return [
    "# Coinage review (sempientor-review 1)",
    "",
    `- Survey: ${surveyId}`,
    "",
    ...marks.flatMap((mark, index) => [
      `## ${index + 1}. ${mark.form}`,
      "",
      `- Coinage: ${mark.id}`,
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
         from coinages where id = $1`,
      [id],
    );

    return row ?? { definition: null, reviewDecision: null };
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [ExportCoinagesModule, ImportReviewModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ImportReviewService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table coinage_parts, coinages, surveys, morphemes, words cascade",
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
      { coinageId: id, form: "unnew", row: 1 },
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

  it("reports each section whose reading id is unreadable, none as a repeat", async () => {
    expect.hasAssertions();

    const summary = await service.importReview({
      text: reviewOf(surveyId, [
        {
          decision: "approved",
          definition: "A",
          form: "unnew",
          id: "not-an-id",
        },
        {
          decision: "approved",
          definition: "B",
          form: "unold",
          id: "nor-this",
        },
      ]),
    });

    expect(summary.errors).toHaveLength(2);
    expect(summary.errors.map(({ message }) => message)).not.toContainEqual(
      expect.stringContaining("already appears"),
    );
  });

  it("re-imports an unedited decided export unchanged, a rejected row and a multi-line definition included", async () => {
    expect.hasAssertions();

    const unnew = await seedReading(database.dataSource, {
      form: "unnew",
      meaningVerdict: "passed",
      parts: [{ morphemeId: unPrefix }],
      score: 0.9,
      surveyId,
    });
    const kinder = await seedReading(database.dataSource, {
      form: "kinder",
      meaningVerdict: "passed",
      parts: [{ morphemeId: unPrefix }],
      score: 0.8,
      surveyId,
    });
    const { text: first } = await database.module
      .get(ExportCoinagesService)
      .exportCoinages({ surveyId });
    const definition = "Line one.\nLine two.";

    await service.importReview({
      text: markExport(
        markExport(first, "unnew", "approved", definition),
        "kinder",
        "rejected",
      ),
    });

    const { text } = await database.module
      .get(ExportCoinagesService)
      .exportCoinages({ includeDecided: true, surveyId });
    const summary = await service.importReview({ text });

    expect(summary).toMatchObject({ changed: false, errors: [] });
    await expect(stored(unnew)).resolves.toStrictEqual({
      definition,
      reviewDecision: "approved",
    });
    await expect(stored(kinder)).resolves.toStrictEqual({
      definition: null,
      reviewDecision: "rejected",
    });
  });

  it("reports a coinage named twice, or from another survey, and applies only the first", async () => {
    expect.hasAssertions();

    const unnew = await seedReading(database.dataSource, {
      form: "unnew",
      parts: [{ morphemeId: unPrefix }],
      surveyId,
    });
    const [other] = await database.dataSource.query<{ id: string }[]>(
      `insert into surveys (kind, parameters) values ('morphological', '{"other": true}') returning id`,
    );

    if (other === undefined) {
      throw new Error("The other survey was not inserted");
    }

    const foreign = await seedReading(database.dataSource, {
      form: "elsewhere",
      parts: [{ morphemeId: unPrefix }],
      surveyId: other.id,
    });
    const section = (n: number, form: string, id: string): string =>
      `\n## ${n}. ${form}\n- Coinage: ${id}\n- Decision: rejected\n- Definition:\n`;
    const text =
      reviewOf(surveyId, [
        {
          decision: "approved",
          definition: "Not new.",
          form: "unnew",
          id: unnew,
        },
      ]) +
      section(2, "again", unnew) +
      section(3, "elsewhere", foreign);
    const summary = await service.importReview({ text });

    expect(summary.errors).toStrictEqual([
      expect.objectContaining({
        message: `Coinage already appears in row 1`,
        row: 2,
      }),
      expect.objectContaining({
        message: `Reading ${foreign} is not in survey ${surveyId}`,
        row: 3,
      }),
    ]);
    await expect(stored(unnew)).resolves.toStrictEqual({
      definition: "Not new.",
      reviewDecision: "approved",
    });
  });
});
