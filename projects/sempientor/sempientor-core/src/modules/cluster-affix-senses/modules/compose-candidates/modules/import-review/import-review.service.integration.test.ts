import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { removeLineFiles } from "../../../../../../../testing/line-files";
import {
  judgePassed,
  markReview as mark,
  seedReviewSurvey,
  tableCount,
  tableSnapshot,
} from "../../../../../../../testing/review-survey";
import { IngestionModule } from "../../../../../ingestion/ingestion.module";
import { DiscoverAffixesModule } from "../../../../../morphemize/modules/discover-affixes/discover-affixes.module";
import { MorphemizeModule } from "../../../../../morphemize/morphemize.module";
import { ClusterAffixSensesModule } from "../../../../cluster-affix-senses.module";
import { ComposeCandidatesModule } from "../../compose-candidates.module";
import { AssayCandidatesModule } from "../assay-candidates/assay-candidates.module";
import { ModelVerdictsModule } from "../assay-candidates/modules/model-verdicts/model-verdicts.module";
import { ExportCandidatesModule } from "../export-candidates/export-candidates.module";
import { ExportCandidatesService } from "../export-candidates/export-candidates.service";
import { RecordCoinagesModule } from "../record-coinages/record-coinages.module";
import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import { ImportReviewModule } from "./import-review.module";
import { ImportReviewService } from "./import-review.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** A definition a person might write for a coinage. */
const DEFINITION = "Not new in the way that matters: worn into familiarity.";

/** A uuid no candidate has. */
const UNKNOWN_ID = "0192d3a0-0000-7000-8000-000000000000";

describe(ImportReviewService, () => {
  let database: DatabaseTestingModule;
  let exporter: ExportCandidatesService;
  let service: ImportReviewService;
  let surveyId: string;

  /** The id of the candidate spelled `form`. */
  async function idOf(form: string): Promise<string> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      "select id from candidates where form = $1",
      [form],
    );

    return row?.id ?? "";
  }

  /** The survey's export, which no one has marked up. */
  async function exported(): Promise<string> {
    const { text } = await exporter.exportCandidates({ surveyId });

    return text;
  }

  /** The forms of the next export, in rank order. */
  async function remaining(): Promise<string[]> {
    const { candidates } = await exporter.exportCandidates({ surveyId });

    return candidates.map(({ form }) => form);
  }

  /** Every row of `table` as JSON, and how many rows it holds. */
  const snapshot = async (table: string): Promise<string> =>
    tableSnapshot(database, table);
  const count = async (table: string): Promise<number> =>
    tableCount(database, table);

  /** The decisions recorded, as `form decision definition`, in form order. */
  async function decisions(): Promise<string[]> {
    const rows = await database.dataSource.query<
      { decision: string; definition: null | string; form: string }[]
    >(
      `select c.form, d.decision, d.definition from review_decisions d
         join candidates c on c.id = d.candidate_id order by c.form`,
    );

    return rows.map(
      ({ decision, definition, form }) =>
        `${form} ${decision} ${definition ?? "-"}`,
    );
  }

  /** The definition of `form`'s coinage, null if it is not one. */
  async function coinageOf(form: string): Promise<null | string> {
    const coinage = await database.module
      .get(RecordCoinagesService)
      .readCoinage({ candidateId: await idOf(form) });

    return coinage?.definition ?? null;
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        IngestionModule,
        MorphemizeModule,
        DiscoverAffixesModule,
        ClusterAffixSensesModule,
        ComposeCandidatesModule,
        AssayCandidatesModule,
        ModelVerdictsModule,
        RecordCoinagesModule,
        ExportCandidatesModule,
        ImportReviewModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ImportReviewService);
    exporter = database.module.get(ExportCandidatesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    surveyId = await seedReviewSurvey(database);
    await judgePassed(database, "unnew");
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("lands decisions beside the machine's verdicts and records a coinage only for an approval with a definition", async () => {
    expect.hasAssertions();

    const candidates = await snapshot("candidates");
    const verdicts = await snapshot("model_verdicts");
    let text = await exported();

    text = mark(text, "unnew", "approved", DEFINITION);
    text = mark(text, "unsinge", "approved");
    text = mark(text, "fairer", "rejected", "ignored note");

    const summary = await service.importReview({ text });

    expect(summary).toMatchObject({
      approved: { imported: 2, unchanged: 0, updated: 0 },
      changed: true,
      coinages: { recorded: 1, revised: 0 },
      errors: [],
      rejected: { imported: 1, unchanged: 0, updated: 0 },
      rows: 5,
      skipped: 2,
      surveyId,
    });
    expect(summary.awaitingDefinition).toStrictEqual([
      { candidateId: await idOf("unsinge"), form: "unsinge", row: 2 },
    ]);
    await expect(decisions()).resolves.toStrictEqual([
      "fairer rejected -",
      `unnew approved ${DEFINITION}`,
      "unsinge approved -",
    ]);
    await expect(coinageOf("unnew")).resolves.toBe(DEFINITION);
    await expect(count("coinages")).resolves.toBe(1);
    await expect(snapshot("candidates")).resolves.toBe(candidates);
    await expect(snapshot("model_verdicts")).resolves.toBe(verdicts);
    await expect(remaining()).resolves.toStrictEqual(["kinder", "wraper"]);
  });

  it("changes nothing when the same file is imported twice, and says so", async () => {
    expect.hasAssertions();

    const base = await exported();
    let text = mark(base, "unnew", "approved", DEFINITION);

    text = mark(text, "unsinge", "approved");
    text = mark(text, "fairer", "rejected");
    await service.importReview({ text });

    const decided = await snapshot("review_decisions");
    const coined = await snapshot("coinages");
    const again = await service.importReview({ text });
    const stale = await service.importReview({ text: base });

    expect(again).toMatchObject({
      approved: { imported: 0, unchanged: 2, updated: 0 },
      changed: false,
      coinages: { recorded: 0, revised: 0 },
      errors: [],
      rejected: { imported: 0, unchanged: 1, updated: 0 },
    });
    expect(again.text).toContain("Nothing changed.");
    expect(stale).toMatchObject({ changed: false, skipped: 5 });
    await expect(snapshot("review_decisions")).resolves.toBe(decided);
    await expect(snapshot("coinages")).resolves.toBe(coined);
  });

  it("takes the newer definition when an approved candidate's definition was edited", async () => {
    expect.hasAssertions();

    const text = mark(await exported(), "unnew", "approved", DEFINITION);

    await service.importReview({ text });

    const summary = await service.importReview({
      text: mark(text, "unnew", "approved", "Worn smooth, never quite new."),
    });

    expect(summary).toMatchObject({
      approved: { imported: 0, unchanged: 0, updated: 1 },
      changed: true,
      coinages: { recorded: 0, revised: 1 },
    });
    await expect(decisions()).resolves.toStrictEqual([
      "unnew approved Worn smooth, never quite new.",
    ]);
    await expect(coinageOf("unnew")).resolves.toBe(
      "Worn smooth, never quite new.",
    );
    await expect(count("coinages")).resolves.toBe(1);
  });

  it("records the coinage when a later file gives an awaiting approval its definition, and a blank never erases one", async () => {
    expect.hasAssertions();

    const awaiting = mark(await exported(), "unnew", "approved");

    await service.importReview({ text: awaiting });

    await expect(count("coinages")).resolves.toBe(0);

    const defined = await service.importReview({
      text: mark(awaiting, "unnew", "approved", DEFINITION),
    });
    const blank = await service.importReview({ text: awaiting });

    expect(defined).toMatchObject({
      approved: { imported: 0, unchanged: 0, updated: 1 },
      awaitingDefinition: [],
      coinages: { recorded: 1, revised: 0 },
    });
    expect(blank).toMatchObject({
      approved: { imported: 0, unchanged: 1, updated: 0 },
      awaitingDefinition: [],
      changed: false,
    });
    await expect(decisions()).resolves.toStrictEqual([
      `unnew approved ${DEFINITION}`,
    ]);
  });

  it("updates a decision that changed, but never deletes a coinage by rejecting it", async () => {
    expect.hasAssertions();

    const base = await exported();
    let first = mark(base, "unnew", "approved", DEFINITION);

    first = mark(first, "unsinge", "approved");
    await service.importReview({ text: first });

    const summary = await service.importReview({
      text: mark(mark(base, "unnew", "rejected"), "unsinge", "rejected"),
    });

    expect(summary).toMatchObject({
      changed: true,
      rejected: { imported: 0, unchanged: 0, updated: 1 },
    });
    expect(summary.errors).toStrictEqual([
      {
        candidateId: await idOf("unnew"),
        line: expect.any(Number),
        message: expect.stringContaining("already a coinage"),
        row: 1,
      },
    ]);
    await expect(decisions()).resolves.toStrictEqual([
      `unnew approved ${DEFINITION}`,
      "unsinge rejected -",
    ]);

    const approvedAgain = await service.importReview({
      text: mark(base, "unsinge", "approved", "Scorch the nap."),
    });

    expect(approvedAgain).toMatchObject({
      approved: { imported: 0, unchanged: 0, updated: 1 },
      coinages: { recorded: 1, revised: 0 },
    });
    await expect(count("coinages")).resolves.toBe(2);
  });

  it("collects per-row errors with their row numbers and still imports the good rows", async () => {
    expect.hasAssertions();

    let text = await exported();

    text = mark(text, "unnew", "approved", DEFINITION);
    text = mark(text, "unsinge", "maybe");
    text = mark(text, "fairer", "rejected");
    text = mark(text, "kinder", "rejected");
    text = text.replace(
      `- Candidate: ${await idOf("kinder")}`,
      `- Candidate: ${UNKNOWN_ID}`,
    );
    text = text.replace(
      `- Candidate: ${await idOf("wraper")}`,
      "- Candidate: not-a-uuid",
    );

    const summary = await service.importReview({ text });

    expect(
      summary.errors.map(({ candidateId, message, row }) => [
        row,
        candidateId,
        message,
      ]),
    ).toStrictEqual([
      [
        2,
        await idOf("unsinge"),
        'Decision "maybe" is not approved, rejected or pending',
      ],
      [4, UNKNOWN_ID, `Candidate ${UNKNOWN_ID} does not exist`],
      [5, null, 'Candidate "not-a-uuid" is not a uuid'],
    ]);
    await expect(decisions()).resolves.toStrictEqual([
      "fairer rejected -",
      `unnew approved ${DEFINITION}`,
    ]);
  });

  it("rejects a row whose definition has a line starting with two number signs, and records nothing for it", async () => {
    expect.hasAssertions();

    let text = await exported();

    text = mark(text, "unnew", "approved", "A word that goes on.\n## and on");
    text = mark(text, "fairer", "rejected");

    const summary = await service.importReview({ text });

    expect(summary.errors.map(({ row }) => row)).toStrictEqual([1, 2]);
    expect(summary.errors[0]?.message).toContain("cut short");
    await expect(decisions()).resolves.toStrictEqual(["fairer rejected -"]);
    await expect(count("coinages")).resolves.toBe(0);
  });

  it("reports a candidate named twice, or from another survey, and applies only the first", async () => {
    expect.hasAssertions();

    const [other] = await database.dataSource.query<{ id: string }[]>(
      `insert into surveys (kind, parameters) values ('morphological', '{"other": true}') returning id`,
    );
    const [foreign] = await database.dataSource.query<{ id: string }[]>(
      `insert into candidates (survey_id, form) values ($1, 'elsewhere') returning id`,
      [other?.id],
    );
    const section = (n: number, form: string, id: string): string =>
      `\n## ${n}. ${form}\n- Candidate: ${id}\n- Decision: rejected\n- Definition:\n`;
    const text =
      mark(await exported(), "unnew", "approved", DEFINITION) +
      section(6, "again", await idOf("unnew")) +
      section(7, "elsewhere", foreign?.id ?? "");
    const summary = await service.importReview({ text });

    expect(summary.errors).toStrictEqual([
      expect.objectContaining({
        message: "Candidate already appears in row 1",
        row: 6,
      }),
      expect.objectContaining({
        message: `Candidate ${foreign?.id} is not in survey ${surveyId}`,
        row: 7,
      }),
    ]);
    await expect(decisions()).resolves.toStrictEqual([
      `unnew approved ${DEFINITION}`,
    ]);
  });

  it("reads Windows line endings, odd case, trailing spaces and the first of a repeated key", async () => {
    expect.hasAssertions();

    const text = mark(
      await exported(),
      "unnew",
      "  APPROVED  \n- Decision: rejected",
      `${DEFINITION}   `,
    );
    const summary = await service.importReview({
      text: text.replaceAll("\n", "\r\n"),
    });

    expect(summary.errors).toStrictEqual([]);
    await expect(decisions()).resolves.toStrictEqual([
      `unnew approved ${DEFINITION}`,
    ]);
  });

  it("reports a coinage recorded elsewhere with another definition instead of overwriting it, and adopts one that agrees", async () => {
    expect.hasAssertions();

    const coinages = database.module.get(RecordCoinagesService);
    const base = await exported();

    await coinages.recordCoinage({
      candidateId: await idOf("unnew"),
      definition: "Written elsewhere.",
    });
    await coinages.recordCoinage({
      candidateId: await idOf("unsinge"),
      definition: DEFINITION,
    });

    const summary = await service.importReview({
      text: mark(
        mark(base, "unnew", "approved", DEFINITION),
        "unsinge",
        "approved",
        DEFINITION,
      ),
    });

    expect(summary.errors).toStrictEqual([
      expect.objectContaining({
        message: expect.stringContaining("different definition"),
        row: 1,
      }),
    ]);
    expect(summary.approved).toStrictEqual({
      imported: 1,
      unchanged: 0,
      updated: 0,
    });
    await expect(decisions()).resolves.toStrictEqual([
      `unsinge approved ${DEFINITION}`,
    ]);
    await expect(coinageOf("unnew")).resolves.toBe("Written elsewhere.");
  });

  it("completes an import interrupted after the coinage, or after a revised coinage, when the same file is run again", async () => {
    expect.hasAssertions();

    const base = await exported();
    const coinages = database.module.get(RecordCoinagesService);
    const file = (form: string, text: string): string =>
      mark(base, form, "approved", text);

    await coinages.recordCoinage({
      candidateId: await idOf("unnew"),
      definition: DEFINITION,
    });
    await service.importReview({ text: file("unsinge", "First.") });
    await coinages.reviseCoinage({
      candidateId: await idOf("unsinge"),
      definition: "Second.",
    });

    const summary = await service.importReview({
      text: mark(file("unnew", DEFINITION), "unsinge", "approved", "Second."),
    });

    expect(summary.errors).toStrictEqual([]);
    expect(summary.approved).toMatchObject({ imported: 1, updated: 1 });
    await expect(decisions()).resolves.toStrictEqual([
      `unnew approved ${DEFINITION}`,
      "unsinge approved Second.",
    ]);
  });

  it("reports a Decision line after the Definition with its row number and records nothing for it", async () => {
    expect.hasAssertions();

    const text = mark(await exported(), "unnew", "pending", DEFINITION).replace(
      `- Definition: ${DEFINITION}`,
      `- Definition: ${DEFINITION}\n- Decision: approved`,
    );
    const summary = await service.importReview({ text });

    expect(summary.errors).toStrictEqual([
      expect.objectContaining({
        message: expect.stringContaining('"- Decision:" line after'),
        row: 1,
      }),
    ]);
    await expect(count("review_decisions")).resolves.toBe(0);
    await expect(count("coinages")).resolves.toBe(0);
  });

  it("flags a duplicate of a candidate whose first section had an error", async () => {
    expect.hasAssertions();

    const id = await idOf("unnew");
    const section = (n: number, decision: string): string =>
      `\n## ${n}. unnew\n- Candidate: ${id}\n- Decision: ${decision}\n- Definition:\n`;
    const summary = await service.importReview({
      text: `# Candidate review (sempientor-review 1)\n${section(1, "maybe")}${section(2, "rejected")}`,
    });

    expect(
      summary.errors.map(({ message, row }) => [row, message]),
    ).toStrictEqual([
      [1, 'Decision "maybe" is not approved, rejected or pending'],
      [2, "Candidate already appears in row 1"],
    ]);
    await expect(count("review_decisions")).resolves.toBe(0);
  });
});
