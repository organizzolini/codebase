import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../../../../../testing/line-files";
import { IngestionModule } from "../../../../../../../ingestion/ingestion.module";
import { IngestionService } from "../../../../../../../ingestion/ingestion.service";
import { OCCUPANCIES_SQL } from "../../../../compose-candidates.constants";
import { AssayCandidatesModule } from "../../assay-candidates.module";
import { AssayCandidatesService } from "../../assay-candidates.service";

import { ModelVerdictsModule } from "./model-verdicts.module";
import { ModelVerdictsService } from "./model-verdicts.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine entries of nine attested words, among them unkind. */
const WORDS_FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../../../../../testing/fixtures/affix-sense-lexicon.jsonl",
);

/** Six forms: three an attested word spells, three gaps. */
const FORMS = ["unfair", "unkind", "unwrap", "unnew", "unsinge", "wraper"];

/** The input a model is asked to judge for a form. */
const inputOf = (form: string): string =>
  `Does a word carry the meaning of ${form}?`;

describe(ModelVerdictsService, () => {
  let assays: AssayCandidatesService;
  let database: DatabaseTestingModule;
  let service: ModelVerdictsService;
  let surveyId: string;
  let wordLines: string[];

  /** The id of the candidate spelled `form`. */
  async function idOf(form: string): Promise<string> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      "select id from candidates where form = $1",
      [form],
    );

    return row?.id ?? "";
  }

  /** The forms still pending a verdict. */
  async function pendingForms(
    model?: { model: string; modelVersion: string },
    limit?: number,
  ): Promise<string[]> {
    const rows = await service.pendingCandidates({
      assay: "meaning",
      surveyId,
      ...model,
      ...(limit === undefined ? {} : { limit }),
    });

    return rows.map(({ form }) => form);
  }

  /** Records one model's verdict on a form. */
  async function judge(
    form: string,
    verdict: "failed" | "passed",
    modelVersion = "1",
  ): Promise<number> {
    return service.recordVerdicts({
      assay: "meaning",
      judgments: [
        { candidateId: await idOf(form), input: inputOf(form), verdict },
      ],
      model: "fixture-model",
      modelVersion,
    });
  }

  beforeAll(async () => {
    const fixture = await readFile(WORDS_FIXTURE, "utf8");

    wordLines = fixture.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [IngestionModule, AssayCandidatesModule, ModelVerdictsModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    assays = database.module.get(AssayCandidatesService);
    service = database.module.get(ModelVerdictsService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table surveys, ingestion_checkpoints, senses, pronunciations, words cascade",
    );
    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(
          Readable.from(wordLines.map((line) => `${line}\n`)),
          "jsonl",
        ),
      );

    const [survey] = await database.dataSource.query<{ id: string }[]>(
      `insert into surveys (kind, parameters) values ('morphological', '{}')
       returning id`,
    );

    surveyId = survey?.id ?? "";
    await database.dataSource.query(
      `insert into candidates (survey_id, form) select $1, f from unnest($2::text[]) as t(f)`,
      [surveyId, FORMS],
    );
    await database.dataSource.query(OCCUPANCIES_SQL, [surveyId, "en"]);
    await assays.assayFormBlocking(surveyId);
    await assays.recordVerdicts({
      assay: "attestation",
      verdicts: [
        { candidateId: await idOf("unnew"), verdict: "passed" },
        { candidateId: await idOf("unsinge"), verdict: "passed" },
        { candidateId: await idOf("wraper"), verdict: "failed" },
      ],
    });
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("offers only candidates both deterministic assays passed, in form order", async () => {
    expect.hasAssertions();

    await expect(pendingForms()).resolves.toStrictEqual(["unnew", "unsinge"]);
    await expect(pendingForms(undefined, 1)).resolves.toStrictEqual(["unnew"]);
  });

  it("does not offer a candidate either deterministic assay has not passed", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update candidates set attestation_verdict = null where form = 'unsinge'",
    );
    await database.dataSource.query(
      "update candidates set form_verdict = null where form = 'unnew'",
    );

    await expect(pendingForms()).resolves.toStrictEqual([]);

    await database.dataSource.query(
      "update candidates set form_verdict = 'passed' where form = 'unnew'",
    );

    await expect(pendingForms()).resolves.toStrictEqual(["unnew"]);
  });

  it("records a judgment once and records a new model version as a new record", async () => {
    expect.hasAssertions();

    await expect(judge("unnew", "passed")).resolves.toBe(1);
    await expect(judge("unnew", "passed")).resolves.toBe(0);
    await expect(judge("unnew", "failed", "2")).resolves.toBe(1);
    await expect(
      database.dataSource.query(
        "select count(*)::int as count from model_verdicts",
      ),
    ).resolves.toStrictEqual([{ count: 2 }]);
  });

  it("reads the latest verdict per candidate, keeping the earlier ones", async () => {
    expect.hasAssertions();

    await judge("unnew", "passed");
    await judge("unnew", "failed", "2");
    await judge("unsinge", "passed");

    const latest = await service.latestVerdicts({
      assay: "meaning",
      candidateIds: [
        await idOf("unnew"),
        await idOf("unsinge"),
        await idOf("wraper"),
      ],
    });

    expect(latest).toHaveLength(2);

    const unnew = latest.find(({ modelVersion }) => modelVersion === "2");

    expect(unnew).toMatchObject({ model: "fixture-model", verdict: "failed" });
    expect(unnew?.createdAt).toBeInstanceOf(Date);
  });

  it("lets a late rerun of an older version override a newer verdict", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unnew");

    await judge("unnew", "failed", "2");
    await judge("unnew", "passed", "1");

    const [latest] = await service.latestVerdicts({
      assay: "meaning",
      candidateIds: [candidateId],
    });

    expect(latest).toMatchObject({ modelVersion: "1", verdict: "passed" });
  });

  it("breaks a tie inside one batch by the later row", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unnew");

    await service.recordVerdicts({
      assay: "meaning",
      judgments: [
        { candidateId, input: "first", verdict: "passed" },
        { candidateId, input: "second", verdict: "failed" },
      ],
      model: "fixture-model",
      modelVersion: "1",
    });

    const [latest] = await service.latestVerdicts({
      assay: "meaning",
      candidateIds: [candidateId],
    });

    expect(latest).toMatchObject({ verdict: "failed" });
  });

  it("refuses a judgment of an unknown candidate with a foreign key error", async () => {
    expect.hasAssertions();

    await expect(
      service.recordVerdicts({
        assay: "meaning",
        judgments: [
          { candidateId: randomUUID(), input: "x", verdict: "passed" },
        ],
        model: "fixture-model",
        modelVersion: "1",
      }),
    ).rejects.toThrow(/violates foreign key constraint/u);
  });

  it("leaves a candidate pending until the model of that version has judged it", async () => {
    expect.hasAssertions();

    await judge("unnew", "passed");

    const first = { model: "fixture-model", modelVersion: "1" };
    const second = { model: "fixture-model", modelVersion: "2" };

    await expect(pendingForms()).resolves.toStrictEqual(["unsinge"]);
    await expect(pendingForms(first)).resolves.toStrictEqual(["unsinge"]);
    await expect(pendingForms(second)).resolves.toStrictEqual([
      "unnew",
      "unsinge",
    ]);
  });

  it("pages the pending candidates after an offset, in rank then form order", async () => {
    expect.hasAssertions();

    const all = await pendingForms();

    await expect(
      service
        .pendingCandidates({
          assay: "meaning",
          limit: 1,
          offset: 2,
          surveyId,
        })
        .then((rows) => rows.map(({ form }) => form)),
    ).resolves.toStrictEqual(all.slice(2, 3));
  });

  it("ranks pending candidates by the most words any of their affixes has, ranked last, and takes the window at --offset of all candidates, judged or not", async () => {
    expect.hasAssertions();

    const [wide, narrow] = await database.dataSource.query<{ id: string }[]>(
      `insert into affixes (form, kind, language, word_count)
       values ('wide', 'prefix', 'en', 90), ('narrow', 'prefix', 'en', 10)
       returning id`,
    );
    const ranked = [
      ["unsinge", wide?.id],
      ["unnew", narrow?.id],
    ] as const;

    for (const [form, affixId] of ranked) {
      await database.dataSource.query(
        "insert into candidate_parts (candidate_id, position, affix_id) values ($1, 0, $2)",
        [await idOf(form), affixId],
      );
    }

    // A candidate with two parts of affixes appears once, ranked by the widest.
    await database.dataSource.query(
      "insert into candidate_parts (candidate_id, position, affix_id) values ($1, 1, $2)",
      [await idOf("unnew"), narrow?.id],
    );

    const pending = async (offset: number): Promise<string[]> =>
      service
        .pendingCandidates({ assay: "meaning", offset, surveyId })
        .then((rows) => rows.map(({ form }) => form));

    await expect(pending(0)).resolves.toStrictEqual(["unsinge", "unnew"]);
    await expect(pending(1)).resolves.toStrictEqual(["unnew"]);

    await judge("unsinge", "passed");

    // The offset stays absolute once the first candidate is judged.
    await expect(pending(0)).resolves.toStrictEqual(["unnew"]);
    await expect(pending(1)).resolves.toStrictEqual(["unnew"]);
    await expect(pending(2)).resolves.toStrictEqual([]);
  });

  it("refuses a model without its version, a repeated judgment in a batch, and a bad survey id", async () => {
    expect.hasAssertions();

    await expect(
      service.pendingCandidates({ assay: "meaning", model: "m", surveyId }),
    ).rejects.toThrow(ZodError);
    await expect(
      service.pendingCandidates({ assay: "meaning", surveyId: "nope" }),
    ).rejects.toThrow(ZodError);

    const candidateId = await idOf("unnew");
    const judgment = { candidateId, input: "same", verdict: "passed" as const };

    await expect(
      service.recordVerdicts({
        assay: "meaning",
        judgments: [judgment, judgment],
        model: "m",
        modelVersion: "1",
      }),
    ).rejects.toThrow(ZodError);
  });

  it("removes a candidate's verdicts with the candidate", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unnew");

    await judge("unnew", "passed");
    await database.dataSource.query(
      "delete from candidates where form = 'unnew'",
    );

    await expect(
      database.dataSource.query(
        "select 1 from model_verdicts where candidate_id = $1",
        [candidateId],
      ),
    ).resolves.toStrictEqual([]);
  });
});
