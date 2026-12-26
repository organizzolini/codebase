import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import {
  CheckpointerModule,
  DailyQuotaExhaustedError,
  GraphRunsModule,
  GraphRunsService,
  InferenceMissError,
} from "@codebase/inference";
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
} from "../../../../../testing/coinages";
import { forgetRuns } from "../../../../../testing/forget-runs";
import { NO_USAGE } from "../../../model/model.constants";
import { DeterministicModelService } from "../../../model/modules/deterministic-model/deterministic-model.service";

import { FAILURE_REASONS } from "./define-coinages.constants";
import { DefineCoinagesModule } from "./define-coinages.module";
import { DefineCoinagesService } from "./define-coinages.service";
import { DescribePartsService } from "./modules/describe-parts/describe-parts.service";

import type { ModelResult } from "../../../model/model.types";
import type { InferenceTier } from "@codebase/inference";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { DataSource } from "typeorm";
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

  /** Answers each candidate in the prompt, or throws the quota error once spent. */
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

/** A writer that has a person define the reading in the database before it replies. */
class DefinedDuringReply extends DraftingModel {
  constructor(
    private readonly dataSource: DataSource,
    private readonly definition: string,
  ) {
    super();
  }

  override async generateStructured<Output extends Record<string, unknown>>(
    tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    await this.dataSource.query(
      "update coinages set definition = $1 where form = 'unruly'",
      [this.definition],
    );

    return super.generateStructured(tier, schema, prompt);
  }
}

/** A writer that throws its error on the first call, then answers as a draft does. */
class FailingOnce extends DraftingModel {
  constructor(private readonly error: Error) {
    super();
  }

  private thrown = false;

  override async generateStructured<Output extends Record<string, unknown>>(
    tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    if (!this.thrown) {
      this.thrown = true;

      throw this.error;
    }

    return super.generateStructured(tier, schema, prompt);
  }
}

describe(DefineCoinagesService, () => {
  let database: DatabaseTestingModule;
  let surveyId: string;
  let unPrefix: string;
  let happy: string;

  /** A service over a fresh writer. */
  function serviceFor(model = new DraftingModel()): {
    model: DraftingModel;
    service: DefineCoinagesService;
  } {
    return {
      model,
      service: new DefineCoinagesService(
        database.dataSource,
        database.module.get(GraphRunsService),
        model,
        new DescribePartsService(),
      ),
    };
  }

  /** Seeds an approved reading of `un` and `happy`, with or without a definition. */
  async function approved(
    form: string,
    definition: null | string = null,
    survey = surveyId,
  ): Promise<string> {
    return seedReading(database.dataSource, {
      definition,
      form,
      parts: [{ morphemeId: unPrefix }, { morphemeId: happy }],
      reviewDecision: "approved",
      surveyId: survey,
    });
  }

  /** The definitions of the readings by form, or `-` where none is written. */
  async function definitions(): Promise<Record<string, string>> {
    const rows = await database.dataSource.query<
      { definition: null | string; form: string }[]
    >(`select form, definition from coinages order by form`);

    return Object.fromEntries(
      rows.map(({ definition, form }) => [form, definition ?? "-"]),
    );
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        GraphRunsModule,
        DefineCoinagesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table coinage_parts, coinages, surveys, morphemes, words cascade",
    );
    await forgetRuns(database);
    surveyId = await seedSurvey(database.dataSource, "define");
    unPrefix = await seedMorpheme(database.dataSource, "un", "prefix");
    happy = await seedMorpheme(database.dataSource, "happy", "root");
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("writes a definition for each approved reading that has none, and never replaces a person's", async () => {
    expect.hasAssertions();

    await approved("unnew");
    await approved("unhappy", HUMAN);
    await approved("unold");

    const { service } = serviceFor();
    const summary = await service.defineCoinages({});

    expect(summary.written).toBe(2);
    expect(summary.failed).toStrictEqual([]);
    expect(summary.finished).toBe(true);
    expect(summary.quotaExhausted).toBe(false);
    await expect(definitions()).resolves.toStrictEqual({
      unhappy: HUMAN,
      unnew: "Describes what unnew would be.",
      unold: "Describes what unold would be.",
    });
  });

  it("writes nothing for a reading that is not approved or is already defined", async () => {
    expect.hasAssertions();

    await seedReading(database.dataSource, {
      form: "unpending",
      parts: [{ morphemeId: unPrefix }],
      surveyId,
    });
    await seedReading(database.dataSource, {
      form: "unrejected",
      parts: [{ morphemeId: unPrefix }],
      reviewDecision: "rejected",
      surveyId,
    });

    const { service } = serviceFor();
    const summary = await service.defineCoinages({});

    expect(summary.written).toBe(0);
    expect(summary.requests).toBe(0);
    await expect(definitions()).resolves.toStrictEqual({
      unpending: "-",
      unrejected: "-",
    });
  });

  it("stops on a spent quota, and a rerun resumes at the readings still undefined", async () => {
    expect.hasAssertions();

    await approved("unaaa");
    await approved("unbbb");
    await approved("unccc");

    const stopped = serviceFor(
      Object.assign(new DraftingModel(), { quotaAfter: 1 }),
    );
    const first = await stopped.service.defineCoinages({ batchSize: 1 });

    expect(first.quotaExhausted).toBe(true);
    expect(first.written).toBe(1);
    expect(first.resumed).toBe(false);

    const resumed = serviceFor();
    const second = await resumed.service.defineCoinages({ batchSize: 1 });

    expect(second.resumed).toBe(true);
    expect(second.written).toBe(2);
    expect(second.quotaExhausted).toBe(false);
    expect(Object.values(await definitions())).not.toContain("-");
    expect(resumed.model.prompts).toHaveLength(2);
  });

  it("keeps a failed reading undefined and retries it on the next run", async () => {
    expect.hasAssertions();

    await approved("unfirst");
    await approved("unsecond");

    const omitting = new DraftingModel();

    omitting.omitted.add("unfirst");

    const first = await serviceFor(omitting).service.defineCoinages({});

    expect(first.written).toBe(1);
    expect(first.failed).toStrictEqual([
      expect.objectContaining({
        form: "unfirst",
        reason: "The reply gave no definition for the reading",
      }),
    ]);

    const second = await serviceFor().service.defineCoinages({});

    expect(second.written).toBe(1);
    await expect(definitions()).resolves.toStrictEqual({
      unfirst: "Describes what unfirst would be.",
      unsecond: "Describes what unsecond would be.",
    });
  });

  it("stops at the limit, leaving the rest for a run to come", async () => {
    expect.hasAssertions();

    await approved("unsold");
    await approved("unopened");

    const summary = await serviceFor().service.defineCoinages({ limit: 1 });

    expect(summary).toMatchObject({ finished: false, written: 1 });
    expect(Object.values(await definitions())).toContain("-");
  });

  it("fails every reading of a reply that fits no schema, and writes none", async () => {
    expect.hasAssertions();

    await approved("unsafe");

    const summary = await serviceFor(
      new FailingOnce(new ZodError([])),
    ).service.defineCoinages({});

    expect(summary.written).toBe(0);
    expect(summary.failed).toStrictEqual([
      expect.objectContaining({
        form: "unsafe",
        reason: FAILURE_REASONS.badReply,
      }),
    ]);
    await expect(definitions()).resolves.toStrictEqual({ unsafe: "-" });
  });

  it("fails an empty definition, and writes none", async () => {
    expect.hasAssertions();

    await approved("unfilled");

    const blank = new DraftingModel();

    blank.raw["unfilled"] = "";

    const summary = await serviceFor(blank).service.defineCoinages({});

    expect(summary.written).toBe(0);
    expect(summary.failed).toStrictEqual([
      expect.objectContaining({
        form: "unfilled",
        reason: FAILURE_REASONS.empty,
      }),
    ]);
  });

  it("counts a definition that is not text as missing, and writes none", async () => {
    expect.hasAssertions();

    await approved("unnamed");

    const malformed = new DraftingModel();

    malformed.raw["unnamed"] = 42;

    const summary = await serviceFor(malformed).service.defineCoinages({});

    expect(summary.written).toBe(0);
    expect(summary.failed).toStrictEqual([
      expect.objectContaining({
        form: "unnamed",
        reason: FAILURE_REASONS.missing,
      }),
    ]);
  });

  it("fails a reply the model could not produce, and tries the reading again next run", async () => {
    expect.hasAssertions();

    await approved("unwanted");

    const summary = await serviceFor(
      new FailingOnce(
        new InferenceMissError("The model returned blank text", NO_USAGE),
      ),
    ).service.defineCoinages({});

    expect(summary.failed).toStrictEqual([
      expect.objectContaining({
        form: "unwanted",
        reason: FAILURE_REASONS.badReply,
      }),
    ]);

    const retried = await serviceFor().service.defineCoinages({});

    expect(retried.written).toBe(1);
  });

  it("counts a reading a person defined during the reply as changed, and keeps theirs", async () => {
    expect.hasAssertions();

    await approved("unruly");

    const summary = await serviceFor(
      new DefinedDuringReply(database.dataSource, HUMAN),
    ).service.defineCoinages({});

    expect(summary.written).toBe(0);
    expect(summary.failed).toStrictEqual([
      expect.objectContaining({
        form: "unruly",
        reason: FAILURE_REASONS.changed,
      }),
    ]);
    await expect(definitions()).resolves.toStrictEqual({ unruly: HUMAN });
  });

  it("defines only the readings of the survey it is given", async () => {
    expect.hasAssertions();

    const other = await seedSurvey(database.dataSource, "other");

    await approved("unhere");
    await approved("unthere", null, other);

    const summary = await serviceFor().service.defineCoinages({ surveyId });

    expect(summary.written).toBe(1);
    await expect(definitions()).resolves.toStrictEqual({
      unhere: "Describes what unhere would be.",
      unthere: "-",
    });
  });
});
