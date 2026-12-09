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
    await database.module.get(IngestionService).ingest({
      identity: "lexicon",
      stream: Readable.from(wordLines.map((line) => `${line}\n`)),
    });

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

  it("rejects an unknown assay and a malformed candidate", async () => {
    expect.hasAssertions();

    await expect(
      service.recordVerdicts({
        assay: "meaning" as "form",
        verdicts: [],
      }),
    ).rejects.toThrow(ZodError);
    await expect(
      service.recordVerdicts({
        assay: "form",
        verdicts: [{ candidateId: "not-a-uuid", verdict: "passed" }],
      }),
    ).rejects.toThrow(ZodError);
  });
});
