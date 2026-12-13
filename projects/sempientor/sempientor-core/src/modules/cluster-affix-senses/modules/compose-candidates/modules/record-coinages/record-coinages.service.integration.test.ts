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
import { AssayCandidatesModule } from "../assay-candidates/assay-candidates.module";
import { AssayCandidatesService } from "../assay-candidates/assay-candidates.service";

import {
  CandidateNotFoundError,
  CoinageConflictError,
} from "./record-coinages.constants";
import { RecordCoinagesModule } from "./record-coinages.module";
import { RecordCoinagesService } from "./record-coinages.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine entries of nine attested words, among them unkind. */
const WORDS_FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures/affix-sense-lexicon.jsonl",
);

/** Three forms: one an attested word spells, two gaps. */
const FORMS = ["unkind", "unnew", "unsinge"];

/** A definition a person might write for a coinage. */
const DEFINITION = "Not new in the way that matters: worn into familiarity.";

describe(RecordCoinagesService, () => {
  let database: DatabaseTestingModule;
  let service: RecordCoinagesService;
  let wordLines: string[];

  /** The id of the candidate spelled `form`. */
  async function idOf(form: string): Promise<string> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      "select id from candidates where form = $1",
      [form],
    );

    return row?.id ?? "";
  }

  /** How many coinages are stored. */
  async function countCoinages(): Promise<number> {
    const [row] = await database.dataSource.query<{ count: string }[]>(
      "select count(*) from coinages",
    );

    return Number(row?.count);
  }

  beforeAll(async () => {
    const fixture = await readFile(WORDS_FIXTURE, "utf8");

    wordLines = fixture.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [IngestionModule, AssayCandidatesModule, RecordCoinagesModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(RecordCoinagesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table coinages, surveys, ingestion_checkpoints, senses, pronunciations, words cascade",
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
    const surveyId = survey?.id ?? "";

    await database.dataSource.query(
      `insert into candidates (survey_id, form) select $1, f from unnest($2::text[]) as t(f)`,
      [surveyId, FORMS],
    );
    await database.dataSource.query(OCCUPANCIES_SQL, [surveyId, "en"]);
    await database.module
      .get(AssayCandidatesService)
      .assayFormBlocking(surveyId);
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("records a coinage with its definition and the candidate it came from", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unnew");
    const recorded = await service.recordCoinage({
      candidateId,
      definition: DEFINITION,
    });

    expect(recorded).toStrictEqual({
      candidateId,
      created: true,
      definition: DEFINITION,
      form: "unnew",
      id: expect.any(String),
    });
    await expect(countCoinages()).resolves.toBe(1);
  });

  it("trims the definition it records", async () => {
    expect.hasAssertions();

    const recorded = await service.recordCoinage({
      candidateId: await idOf("unnew"),
      definition: `\n  ${DEFINITION}  \t`,
    });

    expect(recorded.definition).toBe(DEFINITION);
  });

  it("refuses an empty or blank definition and records nothing", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unnew");

    for (const definition of ["", "   ", "\n\t "]) {
      await expect(
        service.recordCoinage({ candidateId, definition }),
      ).rejects.toThrow(ZodError);
    }

    await expect(
      service.recordCoinage({ candidateId } as never),
    ).rejects.toThrow(ZodError);
    await expect(countCoinages()).resolves.toBe(0);
  });

  it("refuses a candidate id that is not a uuid", async () => {
    expect.hasAssertions();

    await expect(
      service.recordCoinage({ candidateId: "unnew", definition: DEFINITION }),
    ).rejects.toThrow(ZodError);
  });

  it("refuses a candidate that does not exist and records nothing", async () => {
    expect.hasAssertions();

    const candidateId = "0192d3a0-0000-7000-8000-000000000000";

    await expect(
      service.recordCoinage({ candidateId, definition: DEFINITION }),
    ).rejects.toThrow(new CandidateNotFoundError(candidateId));
    await expect(countCoinages()).resolves.toBe(0);
  });

  it("records the same candidate with the same definition once", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unnew");
    const first = await service.recordCoinage({
      candidateId,
      definition: DEFINITION,
    });
    const again = await service.recordCoinage({
      candidateId,
      definition: ` ${DEFINITION} `,
    });

    expect(again).toStrictEqual({ ...first, created: false });
    await expect(countCoinages()).resolves.toBe(1);
  });

  it("refuses a different definition for a candidate already recorded and keeps the first", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unnew");

    await service.recordCoinage({ candidateId, definition: DEFINITION });

    await expect(
      service.recordCoinage({ candidateId, definition: "Something else." }),
    ).rejects.toThrow(CoinageConflictError);
    await expect(service.readCoinage({ candidateId })).resolves.toMatchObject({
      definition: DEFINITION,
    });
  });

  it("records one coinage per candidate, even for the attested form's candidate", async () => {
    expect.hasAssertions();

    await service.recordCoinage({
      candidateId: await idOf("unnew"),
      definition: DEFINITION,
    });
    await service.recordCoinage({
      candidateId: await idOf("unsinge"),
      definition: "To scorch the nap off a thing that was never burnt.",
    });

    await expect(countCoinages()).resolves.toBe(2);
  });

  it("reads a coinage back by id and by candidate, with the form it spells", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unsinge");
    const { created, ...recorded } = await service.recordCoinage({
      candidateId,
      definition: DEFINITION,
    });

    expect(created).toBe(true);
    await expect(
      service.readCoinage({ id: recorded.id }),
    ).resolves.toStrictEqual(recorded);
    await expect(service.readCoinage({ candidateId })).resolves.toStrictEqual(
      recorded,
    );
  });

  it("reads nothing for a coinage that was never recorded", async () => {
    expect.hasAssertions();

    await expect(
      service.readCoinage({ candidateId: await idOf("unnew") }),
    ).resolves.toBeNull();
    await expect(
      service.readCoinage({ id: "0192d3a0-0000-7000-8000-000000000000" }),
    ).resolves.toBeNull();
  });

  it("refuses to read by both or neither key", async () => {
    expect.hasAssertions();

    const id = "0192d3a0-0000-7000-8000-000000000000";

    await expect(service.readCoinage({ candidateId: id, id })).rejects.toThrow(
      ZodError,
    );
    await expect(service.readCoinage({} as never)).rejects.toThrow(ZodError);
  });

  it("revises a recorded definition to a newer one, which recordCoinage would refuse", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unnew");
    const first = await service.recordCoinage({
      candidateId,
      definition: DEFINITION,
    });
    const revised = await service.reviseCoinage({
      candidateId,
      definition: " Newer words. ",
    });

    expect(revised).toStrictEqual({
      ...first,
      created: false,
      definition: "Newer words.",
      revised: true,
    });
    await expect(service.readCoinage({ candidateId })).resolves.toMatchObject({
      definition: "Newer words.",
    });
    await expect(countCoinages()).resolves.toBe(1);
  });

  it("records through revise when nothing is recorded, and changes nothing for the same definition", async () => {
    expect.hasAssertions();

    const candidateId = await idOf("unnew");
    const created = await service.reviseCoinage({
      candidateId,
      definition: DEFINITION,
    });
    const [{ updatedAt: before } = { updatedAt: null }] =
      await database.dataSource.query<{ updatedAt: Date }[]>(
        `select updated_at as "updatedAt" from coinages`,
      );
    const again = await service.reviseCoinage({
      candidateId,
      definition: DEFINITION,
    });
    const [{ updatedAt: after } = { updatedAt: null }] =
      await database.dataSource.query<{ updatedAt: Date }[]>(
        `select updated_at as "updatedAt" from coinages`,
      );

    expect(created).toMatchObject({ created: true, revised: false });
    expect(again).toStrictEqual({ ...created, created: false, revised: false });
    expect(after).toStrictEqual(before);
    await expect(countCoinages()).resolves.toBe(1);
  });

  it("refuses to revise a candidate that does not exist or with a blank definition", async () => {
    expect.hasAssertions();

    const candidateId = "0192d3a0-0000-7000-8000-000000000000";

    await expect(
      service.reviseCoinage({ candidateId, definition: DEFINITION }),
    ).rejects.toThrow(new CandidateNotFoundError(candidateId));
    await expect(
      service.reviseCoinage({
        candidateId: await idOf("unnew"),
        definition: " ",
      }),
    ).rejects.toThrow(ZodError);
    await expect(countCoinages()).resolves.toBe(0);
  });
});
