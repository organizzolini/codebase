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
} from "../../../../../../../testing/line-files";
import { IngestionModule } from "../../../../../ingestion/ingestion.module";
import { IngestionService } from "../../../../../ingestion/ingestion.service";
import { OCCUPANCIES_SQL } from "../../compose-candidates.constants";

import { AssayCandidatesModule } from "./assay-candidates.module";
import { AssayCandidatesService } from "./assay-candidates.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine entries of nine attested words, among them unkind. */
const WORDS_FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures/affix-sense-lexicon.jsonl",
);

/** Six forms: three an attested word spells, three gaps. */
const FORMS = ["unfair", "unkind", "unwrap", "unnew", "unsinge", "wraper"];

describe(AssayCandidatesService, () => {
  let database: DatabaseTestingModule;
  let service: AssayCandidatesService;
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

  /** The forms narrowing returns. */
  async function narrowed(
    filter: Parameters<AssayCandidatesService["narrowCandidates"]>[0],
  ): Promise<string[]> {
    const rows = await service.narrowCandidates(filter);

    return rows.map(({ form }) => form);
  }

  /** The plan of a both-verdicts narrowing, with seqscan off in a rolled-back transaction. */
  async function explainNarrowing(): Promise<string> {
    const runner = database.dataSource.createQueryRunner();

    await runner.startTransaction();

    try {
      await runner.query("set local enable_seqscan = off");

      return JSON.stringify(
        await runner.query(
          `explain select id, form from candidates
            where survey_id = $1 and form_verdict = 'passed'
              and attestation_verdict = 'passed' order by form limit 10`,
          [surveyId],
        ),
      );
    } finally {
      await runner.rollbackTransaction();
      await runner.release();
    }
  }

  beforeAll(async () => {
    const fixture = await readFile(WORDS_FIXTURE, "utf8");

    wordLines = fixture.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [IngestionModule, AssayCandidatesModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(AssayCandidatesService);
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
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("leaves a new candidate pending, apart from a failed one", async () => {
    expect.hasAssertions();

    await expect(narrowed({ form: "pending", surveyId })).resolves.toHaveLength(
      FORMS.length,
    );
    await expect(narrowed({ form: "failed", surveyId })).resolves.toStrictEqual(
      [],
    );
  });

  it("records form blocking from occupancies and keeps the failed candidates", async () => {
    expect.hasAssertions();

    await expect(service.assayFormBlocking(surveyId)).resolves.toBe(
      FORMS.length,
    );
    await expect(narrowed({ form: "failed", surveyId })).resolves.toStrictEqual(
      ["unfair", "unkind", "unwrap"],
    );
    await expect(narrowed({ form: "passed", surveyId })).resolves.toStrictEqual(
      ["unnew", "unsinge", "wraper"],
    );
    await expect(
      narrowed({ form: "pending", surveyId }),
    ).resolves.toStrictEqual([]);
    await expect(narrowed({ surveyId })).resolves.toHaveLength(FORMS.length);
  });

  it("records the same verdicts again without changing a candidate", async () => {
    expect.hasAssertions();

    await service.assayFormBlocking(surveyId);

    await expect(service.assayFormBlocking(surveyId)).resolves.toBe(0);

    const verdicts = [
      { candidateId: await idOf("unnew"), verdict: "passed" as const },
      { candidateId: await idOf("wraper"), verdict: "failed" as const },
    ];

    await expect(
      service.recordVerdicts({ assay: "attestation", verdicts }),
    ).resolves.toBe(2);
    await expect(
      service.recordVerdicts({ assay: "attestation", verdicts }),
    ).resolves.toBe(0);
  });

  it("records the source of a failure and revises it, and refuses a source on a pass or an unknown one", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unnew");
    const sourceOf = async (): Promise<null | string> => {
      const [row] = await database.dataSource.query<
        { attestation_source: null | string }[]
      >("select attestation_source from candidates where id = $1", [
        candidateId,
      ]);

      return row?.attestation_source ?? null;
    };

    await service.recordVerdicts({
      assay: "attestation",
      verdicts: [{ candidateId, source: "corpus", verdict: "failed" }],
    });

    await expect(sourceOf()).resolves.toBe("corpus");
    await expect(
      service.recordVerdicts({
        assay: "attestation",
        verdicts: [{ candidateId, source: "corpus", verdict: "failed" }],
      }),
    ).resolves.toBe(0);
    await expect(
      service.recordVerdicts({
        assay: "attestation",
        verdicts: [{ candidateId, source: "both", verdict: "failed" }],
      }),
    ).resolves.toBe(1);
    await expect(sourceOf()).resolves.toBe("both");

    await service.recordVerdicts({
      assay: "attestation",
      verdicts: [{ candidateId, verdict: "passed" }],
    });

    await expect(sourceOf()).resolves.toBeNull();
    await expect(
      service.recordVerdicts({
        assay: "attestation",
        verdicts: [
          { candidateId, source: "corpus", verdict: "passed" as "failed" },
        ],
      }),
    ).rejects.toThrow(ZodError);
    await expect(
      service.recordVerdicts({
        assay: "attestation",
        verdicts: [
          { candidateId, source: "dream" as "both", verdict: "failed" },
        ],
      }),
    ).rejects.toThrow(ZodError);
  });

  it("narrows by both assays and by pending, in form order up to a limit", async () => {
    expect.hasAssertions();

    await service.assayFormBlocking(surveyId);
    await service.recordVerdicts({
      assay: "attestation",
      verdicts: [
        { candidateId: await idOf("unnew"), verdict: "passed" },
        { candidateId: await idOf("wraper"), verdict: "failed" },
      ],
    });

    await expect(
      narrowed({ attestation: "passed", form: "passed", surveyId }),
    ).resolves.toStrictEqual(["unnew"]);
    await expect(
      narrowed({ attestation: "failed", surveyId }),
    ).resolves.toStrictEqual(["wraper"]);
    await expect(
      narrowed({ attestation: "pending", form: "passed", surveyId }),
    ).resolves.toStrictEqual(["unsinge"]);
    await expect(
      narrowed({ form: "passed", limit: 2, surveyId }),
    ).resolves.toStrictEqual(["unnew", "unsinge"]);
  });

  it("revises a verdict when its evidence changes", async () => {
    expect.hasAssertions();

    await service.assayFormBlocking(surveyId);
    await database.dataSource.query("delete from occupancies");

    await expect(service.assayFormBlocking(surveyId)).resolves.toBe(3);
    await expect(narrowed({ form: "failed", surveyId })).resolves.toStrictEqual(
      [],
    );
  });

  it("flips a passed candidate to failed when a word comes to occupy it", async () => {
    expect.hasAssertions();

    await service.assayFormBlocking(surveyId);
    await database.dataSource.query(
      `insert into occupancies (candidate_id, word_id)
       select $1, id from words where lemma = 'unfair' limit 1`,
      [await idOf("unnew")],
    );

    await expect(service.assayFormBlocking(surveyId)).resolves.toBe(1);
    await expect(narrowed({ form: "failed", surveyId })).resolves.toContain(
      "unnew",
    );
  });

  it("leaves the candidates of another survey untouched", async () => {
    expect.hasAssertions();

    const [other] = await database.dataSource.query<{ id: string }[]>(
      `insert into surveys (kind, parameters) values ('morphological', '{"other": true}')
       returning id`,
    );
    const otherId = other?.id ?? "";

    await database.dataSource.query(
      "insert into candidates (survey_id, form) values ($1, 'unkind')",
      [otherId],
    );
    await service.assayFormBlocking(surveyId);

    await expect(
      narrowed({ form: "pending", surveyId: otherId }),
    ).resolves.toStrictEqual(["unkind"]);
  });

  it("uses the verdict index to read form order with a limit", async () => {
    expect.hasAssertions();

    await service.assayFormBlocking(surveyId);
    // Failed fillers sort first, so scanning the form order would pass thousands of rows.
    await database.dataSource.query(
      `insert into candidates (survey_id, form, form_verdict, attestation_verdict)
       select $1::uuid, 'a' || n, 'failed'::assay_verdict, 'failed'::assay_verdict from generate_series(1, 5000) as n
       union all
       select $1::uuid, 'z' || n, 'passed'::assay_verdict, 'passed'::assay_verdict from generate_series(1, 20) as n`,
      [surveyId],
    );
    await database.dataSource.query("analyze candidates");

    const text = await explainNarrowing();

    expect(text).toContain("candidates_survey_verdicts");
    expect(text).not.toContain("Sort");
  });

  it("rejects an unknown assay, the form assay, and a malformed candidate", async () => {
    expect.hasAssertions();

    await expect(
      service.recordVerdicts({
        assay: "meaning" as "attestation",
        verdicts: [],
      }),
    ).rejects.toThrow(ZodError);
    await expect(
      service.recordVerdicts({ assay: "form" as "attestation", verdicts: [] }),
    ).rejects.toThrow(ZodError);
    await expect(
      service.recordVerdicts({
        assay: "attestation",
        verdicts: [{ candidateId: "not-a-uuid", verdict: "passed" }],
      }),
    ).rejects.toThrow(ZodError);
  });

  it("rejects a batch naming a candidate twice and a survey that is no uuid", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unnew");

    await expect(
      service.recordVerdicts({
        assay: "attestation",
        verdicts: [
          { candidateId, verdict: "passed" },
          { candidateId, verdict: "failed" },
        ],
      }),
    ).rejects.toThrow(ZodError);
    await expect(service.assayFormBlocking("not-a-uuid")).rejects.toThrow(
      ZodError,
    );
  });
});
