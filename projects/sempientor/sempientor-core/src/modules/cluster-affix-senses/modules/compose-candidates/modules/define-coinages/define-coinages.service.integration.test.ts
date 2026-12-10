import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { DailyQuotaExhaustedError } from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import {
  markReview as mark,
  seedReviewSurvey,
  tableCount,
} from "../../../../../../../testing/review-survey";
import { DeterministicModelService } from "../../../../../deterministic-model/deterministic-model.service";
import { IngestionModule } from "../../../../../ingestion/ingestion.module";
import { NO_USAGE } from "../../../../../model/model.constants";
import { MorphemizeModule } from "../../../../../morphemize/morphemize.module";
import { ClusterAffixSensesModule } from "../../../../cluster-affix-senses.module";
import { ComposeCandidatesModule } from "../../compose-candidates.module";
import { AssayCandidatesModule } from "../assay-candidates/assay-candidates.module";
import { ModelVerdictsModule } from "../assay-candidates/modules/model-verdicts/model-verdicts.module";
import { ExportCandidatesModule } from "../export-candidates/export-candidates.module";
import { ExportCandidatesService } from "../export-candidates/export-candidates.service";
import { ImportReviewModule } from "../import-review/import-review.module";
import { ImportReviewService } from "../import-review/import-review.service";
import { RecordCoinagesModule } from "../record-coinages/record-coinages.module";
import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import { DefineCoinagesModule } from "./define-coinages.module";
import { DefineCoinagesService } from "./define-coinages.service";

import type { ModelResult } from "../../../../../model/model.types";
import type { InferenceTier } from "@codebase/inference";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { z } from "zod";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** A definition a person wrote, which a run must never replace. */
const HUMAN = "Not new in the way that matters: worn into familiarity.";

/** The candidate headings in a prompt: its number and its form. */
const CANDIDATE_TAG = /<candidate n="(\d+)">\n(.*)\n/gu;

/**
 * A writer that answers from the prompt it is sent, one definition per
 * candidate it finds. These replies are synthetic, written for the test:
 * none was captured from a hosted model.
 */
class DraftingModel extends DeterministicModelService {
  /** Forms the reply leaves out. */
  omitted = new Set<string>();

  /** The prompts it was sent, in order. */
  prompts: string[] = [];

  /** Requests it answers before the daily quota is spent, or none. */
  quotaAfter: number | undefined;

  /** Raw replies by form, in place of the usual definition. */
  raw: Record<string, unknown> = {};

  override async generateStructured<Output extends Record<string, unknown>>(
    _tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    // A real call is asynchronous, so the replay yields before it answers.
    await Promise.resolve();

    if (
      this.quotaAfter !== undefined &&
      this.prompts.length >= this.quotaAfter
    ) {
      throw new DailyQuotaExhaustedError(1000);
    }

    this.prompts.push(prompt);

    const definitions = [...prompt.matchAll(CANDIDATE_TAG)]
      .map((tag) => ({ form: tag[2] ?? "", number: Number(tag[1]) }))
      .filter(({ form }) => !this.omitted.has(form))
      .map(({ form, number }) => ({
        candidate: number,
        definition: this.raw[form] ?? `Describes what ${form} would be.`,
      }));

    return {
      output: schema.parse({ definitions }),
      usage: NO_USAGE,
    };
  }
}

describe(DefineCoinagesService, () => {
  let database: DatabaseTestingModule;
  let exporter: ExportCandidatesService;
  let importer: ImportReviewService;
  let surveyId: string;

  /** A service over a fresh writer. */
  function serviceFor(): {
    model: DraftingModel;
    service: DefineCoinagesService;
  } {
    const model = new DraftingModel();

    return {
      model,
      service: new DefineCoinagesService(
        database.dataSource,
        database.module.get(RecordCoinagesService),
        model,
      ),
    };
  }

  /** Marks up the survey's export with `decisions` (form to decision, and definition) and imports it. */
  async function decide(
    decisions: Record<string, [string, string?]>,
  ): Promise<string> {
    const { text } = await exporter.exportCandidates({ surveyId });
    let marked = text;

    for (const [form, [decision, definition]] of Object.entries(decisions)) {
      marked = mark(marked, form, decision, definition);
    }

    await importer.importReview({ text: marked });

    return marked;
  }

  /** The coinages and the decision definitions, by form: `coinage | decision`. */
  async function definitions(): Promise<Record<string, string>> {
    const rows = await database.dataSource.query<
      { coinage: null | string; decision: null | string; form: string }[]
    >(
      `select c.form, k.definition as coinage, d.definition as decision
         from review_decisions d join candidates c on c.id = d.candidate_id
         left join coinages k on k.candidate_id = c.id order by c.form`,
    );

    return Object.fromEntries(
      rows.map(({ coinage, decision, form }) => [
        form,
        `${coinage ?? "-"} | ${decision ?? "-"}`,
      ]),
    );
  }

  /** The text a drafting model gives `form` unless told otherwise. */
  const drafted = (form: string): string => `Describes what ${form} would be.`;

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        IngestionModule,
        MorphemizeModule,
        ClusterAffixSensesModule,
        ComposeCandidatesModule,
        AssayCandidatesModule,
        ModelVerdictsModule,
        RecordCoinagesModule,
        ExportCandidatesModule,
        ImportReviewModule,
        DefineCoinagesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    exporter = database.module.get(ExportCandidatesService);
    importer = database.module.get(ImportReviewService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    surveyId = await seedReviewSurvey(database);
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("writes the coinage and the decision the same definition for each approved candidate that has none, and no other", async () => {
    expect.hasAssertions();

    await decide({
      fairer: ["approved"],
      kinder: ["rejected"],
      unnew: ["approved"],
      unsinge: ["approved"],
      wraper: ["approved", HUMAN],
    });

    const { model, service } = serviceFor();
    const summary = await service.defineCoinages({ surveyId });

    expect(summary).toStrictEqual({
      failed: [],
      model: "deterministic/replay",
      quotaExhausted: false,
      requests: 1,
      taken: 3,
      unattempted: 0,
      version: "deterministic-v1",
      written: 3,
    });
    expect(model.prompts[0]).toContain("Parts: fair (Beautiful");
    await expect(definitions()).resolves.toStrictEqual({
      fairer: `${drafted("fairer")} | ${drafted("fairer")}`,
      kinder: "- | -",
      unnew: `${drafted("unnew")} | ${drafted("unnew")}`,
      unsinge: `${drafted("unsinge")} | ${drafted("unsinge")}`,
      wraper: `${HUMAN} | ${HUMAN}`,
    });
  });

  it("leaves a pending candidate alone and does nothing the second time", async () => {
    expect.hasAssertions();

    await decide({ unnew: ["approved"] });

    const { service } = serviceFor();

    await service.defineCoinages({ surveyId });

    const before = await definitions();
    const { model, service: again } = serviceFor();

    await expect(again.defineCoinages({ surveyId })).resolves.toMatchObject({
      requests: 0,
      taken: 0,
      written: 0,
    });
    expect(model.prompts).toStrictEqual([]);
    await expect(definitions()).resolves.toStrictEqual(before);
    await expect(tableCount(database, "coinages")).resolves.toBe(1);
  });

  it("sends the candidates in groups of the batch size", async () => {
    expect.hasAssertions();

    await decide({
      fairer: ["approved"],
      kinder: ["approved"],
      unnew: ["approved"],
      unsinge: ["approved"],
      wraper: ["approved"],
    });

    const { model, service } = serviceFor();
    const summary = await service.defineCoinages({ batchSize: 2, surveyId });

    expect(summary).toMatchObject({ requests: 3, taken: 5, written: 5 });
    expect(
      model.prompts.map((prompt) => prompt.match(CANDIDATE_TAG)?.length),
    ).toStrictEqual([2, 2, 1]);
  });

  it("takes at most the limit and the next run takes the rest", async () => {
    expect.hasAssertions();

    await decide({
      fairer: ["approved"],
      kinder: ["approved"],
      unnew: ["approved"],
    });

    const { service } = serviceFor();

    await expect(
      service.defineCoinages({ limit: 2, surveyId }),
    ).resolves.toMatchObject({ taken: 2, written: 2 });
    await expect(service.defineCoinages({ surveyId })).resolves.toMatchObject({
      taken: 1,
      written: 1,
    });
  });

  it("counts a failed entry and leaves only that candidate unwritten", async () => {
    expect.hasAssertions();

    await decide({
      fairer: ["approved"],
      kinder: ["approved"],
      unnew: ["approved"],
      unsinge: ["approved"],
      wraper: ["approved"],
    });

    const { model, service } = serviceFor();

    model.omitted.add("fairer");
    model.raw = {
      kinder: "   ",
      unnew: "x".repeat(401),
      unsinge:
        "Do not repeat the word itself, and do not quote the list of parts.",
      wraper: "A <candidate> tag.",
    };

    const summary = await service.defineCoinages({ surveyId });

    expect(summary).toMatchObject({ taken: 5, unattempted: 0, written: 0 });
    expect(
      summary.failed.map(({ form, reason }) => `${form}: ${reason}`),
    ).toStrictEqual([
      "fairer: The reply gave no definition for the candidate",
      "kinder: The definition is empty",
      "unnew: The definition is longer than 400 characters",
      "unsinge: The definition repeats the instructions",
      "wraper: The definition contains angle brackets",
    ]);
    await expect(tableCount(database, "coinages")).resolves.toBe(0);

    // A rerun with a sound reply writes exactly the ones that failed.
    const rerun = serviceFor();

    await expect(
      rerun.service.defineCoinages({ surveyId }),
    ).resolves.toMatchObject({ written: 5 });
  });

  it("collapses a multi-line reply to one line and keeps the others when one is bad", async () => {
    expect.hasAssertions();

    await decide({ kinder: ["approved"], unnew: ["approved"] });

    const { model, service } = serviceFor();

    model.raw = { kinder: "  Gentler,\n\nmore  considerate.  ", unnew: "" };
    await service.defineCoinages({ surveyId });

    await expect(definitions()).resolves.toStrictEqual({
      kinder: "Gentler, more considerate. | Gentler, more considerate.",
      unnew: "- | -",
    });
  });

  it("counts every candidate of a group whose reply fits no schema, and writes the next group", async () => {
    expect.hasAssertions();

    await decide({
      fairer: ["approved"],
      kinder: ["approved"],
      unnew: ["approved"],
    });

    const { model, service } = serviceFor();
    let calls = 0;
    const generate = model.generateStructured.bind(model);

    model.generateStructured = async (tier, schema, prompt) => {
      calls += 1;

      if (calls === 1)
        return { output: schema.parse({ nonsense: true }), usage: NO_USAGE };

      return generate(tier, schema, prompt);
    };

    const summary = await service.defineCoinages({ batchSize: 2, surveyId });

    expect(summary).toMatchObject({ requests: 2, written: 1 });
    expect(
      summary.failed.map(({ form, reason }) => `${form}: ${reason}`),
    ).toStrictEqual([
      "fairer: The model's reply did not fit the schema",
      "kinder: The model's reply did not fit the schema",
    ]);
  });

  it("stops cleanly when the daily quota is spent, keeps the groups it recorded, and a rerun resumes", async () => {
    expect.hasAssertions();

    await decide({
      fairer: ["approved"],
      kinder: ["approved"],
      unnew: ["approved"],
      unsinge: ["approved"],
      wraper: ["approved"],
    });

    const { model, service } = serviceFor();

    model.quotaAfter = 1;

    await expect(
      service.defineCoinages({ batchSize: 2, surveyId }),
    ).resolves.toMatchObject({
      quotaExhausted: true,
      requests: 1,
      taken: 5,
      unattempted: 3,
      written: 2,
    });
    await expect(tableCount(database, "coinages")).resolves.toBe(2);

    const resumed = serviceFor();

    await expect(
      resumed.service.defineCoinages({ batchSize: 2, surveyId }),
    ).resolves.toMatchObject({ quotaExhausted: false, taken: 3, written: 3 });
    await expect(tableCount(database, "coinages")).resolves.toBe(5);
  });

  it("records no coinage when its decision cannot be given the definition", async () => {
    expect.hasAssertions();

    await decide({ unnew: ["approved"] });
    await database.dataSource.query(
      `create function refuse_update() returns trigger language plpgsql as $$ begin raise exception 'refused'; end $$;
       create trigger refuse before update on review_decisions for each row execute function refuse_update();`,
    );

    const { service } = serviceFor();

    try {
      await expect(service.defineCoinages({ surveyId })).rejects.toThrow(
        "refused",
      );
      await expect(tableCount(database, "coinages")).resolves.toBe(0);
    } finally {
      await database.dataSource.query(
        "drop trigger refuse on review_decisions; drop function refuse_update()",
      );
    }

    await expect(service.defineCoinages({ surveyId })).resolves.toMatchObject({
      written: 1,
    });
  });

  it("never replaces what a person wrote after the run took the candidate", async () => {
    expect.hasAssertions();

    await decide({ kinder: ["approved"], unnew: ["approved"] });

    const { model, service } = serviceFor();
    const generate = model.generateStructured.bind(model);

    // While the writer is thinking, a person records kinder's coinage, then gives unnew's decision a definition.
    model.generateStructured = async (tier, schema, prompt) => {
      await database.dataSource.query(
        `insert into coinages (candidate_id, definition) select id, 'Person kind.' from candidates where form = 'kinder'`,
      );
      await database.dataSource.query(
        `update review_decisions set definition = 'Person new.' where candidate_id = (select id from candidates where form = 'unnew')`,
      );

      return generate(tier, schema, prompt);
    };

    const summary = await service.defineCoinages({ surveyId });

    expect(summary.written).toBe(0);
    expect(
      summary.failed.map(({ form, reason }) => `${form}: ${reason}`),
    ).toStrictEqual([
      "kinder: The candidate is already a coinage with a different definition",
      "unnew: The decision no longer awaits a definition, so nothing was recorded",
    ]);
    await expect(definitions()).resolves.toStrictEqual({
      kinder: "Person kind. | -",
      unnew: "- | Person new.",
    });
  });

  it("leaves no foreign coinage: the same marked-up file imports again unchanged and the export omits the candidates", async () => {
    expect.hasAssertions();

    const marked = await decide({ unnew: ["approved"], unsinge: ["approved"] });
    const { service } = serviceFor();

    await service.defineCoinages({ surveyId });

    const again = await importer.importReview({ text: marked });

    expect(again).toMatchObject({
      awaitingDefinition: [],
      changed: false,
      coinages: { recorded: 0, revised: 0 },
      errors: [],
    });

    const { candidates } = await exporter.exportCandidates({ surveyId });

    expect(candidates.map(({ form }) => form)).toStrictEqual([
      "fairer",
      "kinder",
      "wraper",
    ]);
  });

  it("limits a run to one survey", async () => {
    expect.hasAssertions();

    await decide({ unnew: ["approved"] });

    const { service } = serviceFor();

    await expect(
      service.defineCoinages({
        surveyId: "0192d3a0-0000-7000-8000-000000000000",
      }),
    ).resolves.toMatchObject({ taken: 0 });
    await expect(service.defineCoinages({})).resolves.toMatchObject({
      taken: 1,
      written: 1,
    });
  });
});
