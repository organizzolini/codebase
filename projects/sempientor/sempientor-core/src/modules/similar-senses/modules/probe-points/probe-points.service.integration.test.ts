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

import { DeterministicModelService } from "../../../deterministic-model/deterministic-model.service";
import { vectorLiteral } from "../../../embed-senses/embed-senses.utilities";
import { IngestionModule } from "../../../ingestion/ingestion.module";
import { IngestionService } from "../../../ingestion/ingestion.service";
import { SenseNotEmbeddedError } from "../../similar-senses.constants";
import { SimilarSensesService } from "../../similar-senses.service";

import { ZeroPointError } from "./probe-points.constants";
import { ProbePointsService } from "./probe-points.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine lexicon slice whose senses are probed. */
const FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures/english-lexicon.jsonl",
);

/** The model every healthy embedding carries. */
const BASE_MODEL = "deterministic/text-hash";

/** The width of the stored vectors. */
const WIDTH = 4096;

/** Cosine distance, computed here and not by the database. */
function cosineDistance(left: number[], right: number[]): number {
  const dot = left.reduce(
    (sum, value, index) => sum + value * (right[index] ?? 0),
    0,
  );

  return 1 - dot / (Math.hypot(...left) * Math.hypot(...right));
}

/** The vector with these dimensions set and every other zero. */
function sparse(components: Record<number, number>): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  for (const [dimension, value] of Object.entries(components)) {
    vector[Number(dimension)] = value;
  }

  return vector;
}

/** The vector scaled to unit length. */
function unit(vector: number[]): number[] {
  const length = Math.hypot(...vector);

  return vector.map((value) => value / length);
}

describe(ProbePointsService, () => {
  let database: DatabaseTestingModule;
  let ids: string[];
  let probe: ProbePointsService;

  /** Gives a sense this vector, as the model that made it. */
  async function place(
    id: string | undefined,
    vector: number[],
  ): Promise<void> {
    await database.dataSource.query(
      `update senses set embedding = $2::halfvec(4096), embedding_model = $3,
              embedding_dimensions = $4, embedding_version = 'test' where id = $1`,
      [id, vectorLiteral(vector), BASE_MODEL, WIDTH],
    );
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [IngestionModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });

    const text = await readFile(FIXTURE, "utf8");
    const lines = text.split("\n").filter(Boolean);

    await database.module.get(IngestionService).ingest({
      identity: "lexicon",
      stream: Readable.from(lines.map((line) => `${line}\n`)),
    });
    const rows = await database.dataSource.query<{ id: string }[]>(
      "select id from senses order by id",
    );

    ids = rows.map(({ id }) => id);
    const model = new DeterministicModelService();

    probe = new ProbePointsService(
      database.dataSource,
      model,
      new SimilarSensesService(database.dataSource, model),
    );
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      `update senses set embedding = null, embedding_model = null,
              embedding_dimensions = null, embedding_version = null`,
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("finds the sense constructed halfway between two, ahead of decoys", async () => {
    expect.hasAssertions();

    const middle = unit(sparse({ 0: 1, 1: 1 }));

    await place(ids[0], sparse({ 0: 1 }));
    await place(ids[1], sparse({ 1: 1 }));
    await place(ids[2], sparse({ 2: 1 }));
    await place(ids[3], middle);
    await place(ids[4], unit(sparse({ 0: 1, 1: 0.2 })));

    const matches = await probe.probe({
      count: 3,
      operands: [{ senseId: ids[0] ?? "" }, { senseId: ids[1] ?? "" }],
    });

    expect(matches.map(({ senseId }) => senseId)).toStrictEqual([
      ids[3],
      ids[4],
      ids[2],
    ]);
    expect(matches[0]?.distance).toBeCloseTo(0, 3);
  });

  it("finds the analogy a - b + c", async () => {
    expect.hasAssertions();

    const man = sparse({ 0: 1 });
    const woman = unit(sparse({ 0: 1, 1: 1 }));
    const king = sparse({ 2: 1 });
    const queen = unit(
      king.map(
        (value, index) => value + (woman[index] ?? 0) - (man[index] ?? 0),
      ),
    );

    await place(ids[0], man);
    await place(ids[1], woman);
    await place(ids[2], king);
    await place(ids[3], queen);
    await place(ids[4], sparse({ 3: 1 }));

    const [best] = await probe.probe({
      operands: [
        { senseId: ids[2] ?? "" },
        { senseId: ids[0] ?? "", weight: -1 },
        { senseId: ids[1] ?? "" },
      ],
    });

    expect(best?.senseId).toBe(ids[3]);
    expect(best?.distance).toBeCloseTo(0, 3);
  });

  it("leaves operands out by default and ranks them when asked", async () => {
    expect.hasAssertions();

    await place(ids[0], sparse({ 0: 1 }));
    await place(ids[1], unit(sparse({ 0: 1, 1: 0.5 })));
    await place(ids[2], unit(sparse({ 0: 1, 2: 1 })));

    const operands = [{ senseId: ids[0] ?? "" }];
    const without = await probe.probe({ count: 1, operands });
    const withOperands = await probe.probe({
      count: 2,
      includeOperands: true,
      operands,
    });

    expect(without.map(({ senseId }) => senseId)).toStrictEqual([ids[1]]);
    expect(withOperands.map(({ senseId }) => senseId)).toStrictEqual([
      ids[0],
      ids[1],
    ]);
    expect(withOperands[0]?.distance).toBeCloseTo(0, 3);
  });

  it("returns cosine distances in order with each sense's words", async () => {
    expect.hasAssertions();

    const vectors = [
      sparse({ 0: 1 }),
      sparse({ 0: 1, 1: 0.1 }),
      sparse({ 0: 1, 1: 0.5 }),
      sparse({ 0: 1, 1: 1 }),
      sparse({ 1: 1 }),
    ];

    // Placed out of order so insertion or id order cannot pass as distance order.
    for (const rank of [3, 0, 4, 2, 1]) {
      await place(ids[rank], vectors[rank] ?? []);
    }

    const matches = await probe.probe({
      count: 4,
      operands: [{ senseId: ids[0] ?? "" }],
    });

    expect(matches.map(({ senseId }) => senseId)).toStrictEqual([
      ids[1],
      ids[2],
      ids[3],
      ids[4],
    ]);

    for (const [index, match] of matches.entries()) {
      expect(match.distance).toBeCloseTo(
        cosineDistance(vectors[0] ?? [], vectors[index + 1] ?? []),
        3,
      );
    }

    const [row] = await database.dataSource.query<
      { gloss: string; lemma: string; part_of_speech: string }[]
    >(
      `select w.lemma, w.part_of_speech, s.gloss from senses s
         join words w on w.id = s.word_id where s.id = $1`,
      [ids[1]],
    );

    expect(matches[0]).toMatchObject({
      gloss: row?.gloss,
      lemma: row?.lemma,
      partOfSpeech: row?.part_of_speech,
    });
  });

  it("breaks equal distances by sense id", async () => {
    expect.hasAssertions();

    await place(ids[0], sparse({ 0: 1 }));
    await place(ids[1], sparse({ 1: 1 }));
    await place(ids[2], sparse({ 1: 1 }));
    await place(ids[3], sparse({ 1: 1 }));

    const matches = await probe.probe({
      operands: [{ senseId: ids[0] ?? "" }],
    });

    expect(matches.map(({ senseId }) => senseId)).toStrictEqual(
      [ids[1], ids[2], ids[3]].toSorted(),
    );
  });

  it("refuses operands that cancel", async () => {
    expect.hasAssertions();

    await place(ids[0], sparse({ 0: 1 }));

    await expect(
      probe.probe({
        operands: [
          { senseId: ids[0] ?? "" },
          { senseId: ids[0] ?? "", weight: -1 },
        ],
      }),
    ).rejects.toThrow(ZeroPointError);
  });

  it("refuses an unknown sense and a sense with no embedding", async () => {
    expect.hasAssertions();

    await place(ids[0], sparse({ 0: 1 }));

    await expect(
      probe.probe({
        operands: [
          { senseId: ids[0] ?? "" },
          { senseId: "00000000-0000-4000-8000-000000000000" },
        ],
      }),
    ).rejects.toThrow(SenseNotEmbeddedError);
    await expect(
      probe.probe({ operands: [{ senseId: ids[1] ?? "" }] }),
    ).rejects.toThrow(SenseNotEmbeddedError);
  });

  it("refuses an empty operand list and a count out of bounds", async () => {
    expect.hasAssertions();

    await expect(probe.probe({ operands: [] })).rejects.toThrow(ZodError);

    for (const count of [0, 51]) {
      await expect(
        probe.probe({ count, operands: [{ senseId: ids[0] ?? "" }] }),
      ).rejects.toThrow(ZodError);
    }

    await expect(
      probe.probe({ operands: [{ senseId: ids[0] ?? "", weight: 0 }] }),
    ).rejects.toThrow(ZodError);
  });
});
