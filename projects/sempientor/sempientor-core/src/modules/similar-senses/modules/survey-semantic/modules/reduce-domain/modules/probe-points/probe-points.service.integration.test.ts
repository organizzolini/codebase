import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { CheckpointerModule } from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../../../../../testing/line-files";
import { IngestionModule } from "../../../../../../../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../../../../../../../core/modules/ingestion/ingestion.service";
import { VectorsService } from "../../../../../../../embed-senses/modules/vectors/vectors.service";
import { DeterministicModelService } from "../../../../../../../model/modules/deterministic-model/deterministic-model.service";
import { SenseNotEmbeddedError } from "../../../../../../similar-senses.constants";
import { SimilarSensesService } from "../../../../../../similar-senses.service";

import { ProbeExpressionsService } from "./modules/probe-expressions/probe-expressions.service";
import {
  AmbiguousSenseError,
  UnknownSenseError,
  ZeroPointError,
} from "./probe-points.constants";
import { ProbePointsService } from "./probe-points.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine lexicon slice whose senses are probed. */
const FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../../../../../testing/fixtures/wiktionary/english-lexicon.jsonl",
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
  let vectorsService: VectorsService;

  let database: DatabaseTestingModule;
  let ids: string[];
  let probe: ProbePointsService;

  /** Gives a sense this vector, as the model that made it. */
  async function place(
    id: string | undefined,
    vector: number[],
    model = BASE_MODEL,
  ): Promise<void> {
    await database.dataSource.query(
      `update senses set embedding = $2::halfvec(4096), embedding_model = $3,
              embedding_dimensions = $4, embedding_version = 'test' where id = $1`,
      [id, vectorsService.vectorLiteral(vector), model, WIDTH],
    );
  }

  /** The id of the sense a lemma, part of speech and position name. */
  async function senseOf(
    lemma: string,
    partOfSpeech: string,
    position: number,
  ): Promise<string> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      `select s.id from senses s join words w on w.id = s.word_id
        where w.lemma = $1 and w.part_of_speech = $2 and s.position = $3`,
      [lemma, partOfSpeech, position],
    );

    return row?.id ?? "";
  }

  beforeAll(async () => {
    ({ instance: vectorsService } = await buildTestingModule(VectorsService));

    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });

    const text = await readFile(FIXTURE, "utf8");
    const lines = text.split("\n").filter(Boolean);

    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(
          Readable.from(lines.map((line) => `${line}\n`)),
          "jsonl",
        ),
      );
    const rows = await database.dataSource.query<{ id: string }[]>(
      "select id from senses order by id",
    );

    ids = rows.map(({ id }) => id);
    const model = new DeterministicModelService();

    probe = new ProbePointsService(
      database.dataSource,
      model,
      new SimilarSensesService(
        database.dataSource,
        model,
        new VectorsService(),
      ),
      new ProbeExpressionsService(),
    );
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      `update senses set embedding = null, embedding_model = null,
              embedding_dimensions = null, embedding_version = null`,
    );
  });

  afterAll(async () => {
    await removeLineFiles();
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
      operands: [{ sense: ids[0] ?? "" }, { sense: ids[1] ?? "" }],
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
        { sense: ids[2] ?? "" },
        { sense: ids[0] ?? "", weight: -1 },
        { sense: ids[1] ?? "" },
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

    const operands = [{ sense: ids[0] ?? "" }];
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
      operands: [{ sense: ids[0] ?? "" }],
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
      operands: [{ sense: ids[0] ?? "" }],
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
          { sense: ids[0] ?? "" },
          { sense: ids[0] ?? "", weight: -1 },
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
          { sense: ids[0] ?? "" },
          { sense: "00000000-0000-4000-8000-000000000000" },
        ],
      }),
    ).rejects.toThrow(SenseNotEmbeddedError);
    await expect(
      probe.probe({ operands: [{ sense: ids[1] ?? "" }] }),
    ).rejects.toThrow(SenseNotEmbeddedError);
  });

  it("refuses an empty operand list and a count out of bounds", async () => {
    expect.hasAssertions();

    await expect(probe.probe({ operands: [] })).rejects.toThrow(ZodError);

    for (const count of [0, 51]) {
      await expect(
        probe.probe({ count, operands: [{ sense: ids[0] ?? "" }] }),
      ).rejects.toThrow(ZodError);
    }

    await expect(
      probe.probe({ operands: [{ sense: ids[0] ?? "", weight: 0 }] }),
    ).rejects.toThrow(ZodError);
  });

  describe("named senses", () => {
    it("resolves lemma#pos#position and a bare lemma, and an analogy by words equals the one by ids", async () => {
      expect.hasAssertions();

      const word = await senseOf("word", "verb", 0);
      const swap = await senseOf("swap", "noun", 0);
      const encyclopaedia = await senseOf("encyclopaedia", "noun", 0);
      const target = await senseOf("able", "verb", 1);
      const man = sparse({ 0: 1 });
      const woman = unit(sparse({ 0: 1, 1: 1 }));
      const king = sparse({ 2: 1 });

      await place(word, man);
      await place(swap, woman);
      await place(encyclopaedia, king);
      await place(
        target,
        unit(
          king.map(
            (value, index) => value + (woman[index] ?? 0) - (man[index] ?? 0),
          ),
        ),
      );

      const byWords = await probe.probe({
        operands: [
          { sense: "encyclopaedia" },
          { sense: "word#verb#0", weight: -1 },
          { sense: "swap#noun" },
        ],
      });
      const byIds = await probe.probe({
        operands: [
          { sense: encyclopaedia },
          { sense: word, weight: -1 },
          { sense: swap },
        ],
      });

      expect(byWords[0]?.senseId).toBe(target);
      expect(byWords).toStrictEqual(byIds);
    });

    it("lists the candidates when a name fits several senses", async () => {
      expect.hasAssertions();

      const error = await probe
        .probe({ operands: [{ sense: "raptor#noun#0" }] })
        .catch((error_: unknown) => error_);

      expect(error).toBeInstanceOf(AmbiguousSenseError);
      expect(String(error)).toContain(
        "raptor#noun#0 (etymology 1): A bird of prey.",
      );
      expect(String(error)).toContain(
        "raptor#noun#0 (etymology 2): One of the ",
      );
      await expect(
        probe.probe({ operands: [{ sense: "cat" }] }),
      ).rejects.toThrow(AmbiguousSenseError);
    });

    it("refuses a name no sense has", async () => {
      expect.hasAssertions();

      for (const sense of ["zzzz", "word#verb#9", "word#noun"]) {
        await expect(probe.probe({ operands: [{ sense }] })).rejects.toThrow(
          UnknownSenseError,
        );
      }
    });
  });

  it("probes a duplicated operand as one sense counted twice", async () => {
    expect.hasAssertions();

    await place(ids[0], sparse({ 0: 1 }));
    await place(ids[1], unit(sparse({ 0: 1, 1: 0.5 })));
    await place(ids[2], unit(sparse({ 0: 1, 2: 1 })));

    const once = await probe.probe({
      count: 2,
      operands: [{ sense: ids[0] ?? "" }],
    });
    const twice = await probe.probe({
      count: 2,
      operands: [{ sense: ids[0] ?? "" }, { sense: ids[0] ?? "" }],
    });

    expect(twice).toStrictEqual(once);
    expect(twice.map(({ senseId }) => senseId)).toStrictEqual([ids[1], ids[2]]);
  });

  it("ignores a sense another model embedded", async () => {
    expect.hasAssertions();

    await place(ids[0], sparse({ 0: 1 }), "other/model");

    await expect(
      probe.probe({ operands: [{ sense: ids[0] ?? "" }] }),
    ).rejects.toThrow(SenseNotEmbeddedError);
  });

  it("weighs operands by direction, not raw length", async () => {
    expect.hasAssertions();

    await place(ids[0], sparse({ 0: 100 }));
    await place(ids[1], sparse({ 1: 0.01 }));
    await place(ids[2], unit(sparse({ 0: 1, 1: 1 })));
    await place(ids[3], sparse({ 0: 1 }));

    const [best] = await probe.probe({
      operands: [{ sense: ids[0] ?? "" }, { sense: ids[1] ?? "" }],
    });

    expect(best?.senseId).toBe(ids[2]);
    expect(best?.distance).toBeCloseTo(0, 3);
  });

  it("refuses operands that cancel to within the stored precision", async () => {
    expect.hasAssertions();

    await place(ids[0], sparse({ 0: 1 }));
    await place(ids[1], unit(sparse({ 0: 1, 1: 0.0002 })));

    await expect(
      probe.probe({
        operands: [
          { sense: ids[0] ?? "" },
          { sense: ids[1] ?? "", weight: -1 },
        ],
      }),
    ).rejects.toThrow(ZeroPointError);
  });
});
