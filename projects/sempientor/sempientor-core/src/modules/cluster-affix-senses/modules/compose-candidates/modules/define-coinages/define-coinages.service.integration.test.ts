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
import { DraftingModel } from "../../../../../../../testing/drafting-model";
import { forgetRuns } from "../../../../../../../testing/forget-runs";
import { GraphRunsModule } from "../../../../../graph-runs/graph-runs.module";
import { GraphRunsService } from "../../../../../graph-runs/graph-runs.service";

import { DefineCoinagesModule } from "./define-coinages.module";
import { DefineCoinagesService } from "./define-coinages.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** A definition a person wrote, which a run must never replace. */
const HUMAN = "Not new in the way that matters: worn into familiarity.";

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
    >(`select form, definition from coinage_readings order by form`);

    return Object.fromEntries(
      rows.map(({ definition, form }) => [form, definition ?? "-"]),
    );
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [GraphRunsModule, DefineCoinagesModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table coinage_reading_parts, coinage_readings, surveys, morpheme_forms, words cascade",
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
