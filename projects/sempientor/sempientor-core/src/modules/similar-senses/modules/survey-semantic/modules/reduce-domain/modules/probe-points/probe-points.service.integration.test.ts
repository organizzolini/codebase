import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import {
  clearSenses,
  placeSense,
} from "../../../../../../../../../testing/database/embeddings";
import {
  ingestLines,
  senseIdOf,
  senseIds,
} from "../../../../../../../../../testing/database/lexicon";
import {
  SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS,
  startSempientorDatabase,
} from "../../../../../../../../../testing/database/sempientor-database";
import {
  readFixtureLines,
  removeLineFiles,
} from "../../../../../../../../../testing/line-files";
import { sparse } from "../../../../../../../../../testing/vectors";
import { IngestionModule } from "../../../../../../../core/modules/ingestion/ingestion.module";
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

/** Cosine distance, computed here and not by the database. */
function cosineDistance(left: number[], right: number[]): number {
  const dot = left.reduce(
    (sum, value, index) => sum + value * (right[index] ?? 0),
    0,
  );

  return 1 - dot / (Math.hypot(...left) * Math.hypot(...right));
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

  beforeAll(async () => {
    database = await startSempientorDatabase(IngestionModule);

    const lines = await readFixtureLines("wiktionary/english-lexicon.jsonl");

    await ingestLines(database, lines);
    ids = await senseIds(database);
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
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await clearSenses(database);
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  it("finds the sense constructed halfway between two, ahead of decoys", async () => {
    expect.hasAssertions();

    const middle = unit(sparse({ 0: 1, 1: 1 }));

    await placeSense(database, ids[0], sparse({ 0: 1 }));
    await placeSense(database, ids[1], sparse({ 1: 1 }));
    await placeSense(database, ids[2], sparse({ 2: 1 }));
    await placeSense(database, ids[3], middle);
    await placeSense(database, ids[4], unit(sparse({ 0: 1, 1: 0.2 })));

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

    await placeSense(database, ids[0], man);
    await placeSense(database, ids[1], woman);
    await placeSense(database, ids[2], king);
    await placeSense(database, ids[3], queen);
    await placeSense(database, ids[4], sparse({ 3: 1 }));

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

    await placeSense(database, ids[0], sparse({ 0: 1 }));
    await placeSense(database, ids[1], unit(sparse({ 0: 1, 1: 0.5 })));
    await placeSense(database, ids[2], unit(sparse({ 0: 1, 2: 1 })));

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
      await placeSense(database, ids[rank], vectors[rank] ?? []);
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

    await placeSense(database, ids[0], sparse({ 0: 1 }));
    await placeSense(database, ids[1], sparse({ 1: 1 }));
    await placeSense(database, ids[2], sparse({ 1: 1 }));
    await placeSense(database, ids[3], sparse({ 1: 1 }));

    const matches = await probe.probe({
      operands: [{ sense: ids[0] ?? "" }],
    });

    expect(matches.map(({ senseId }) => senseId)).toStrictEqual(
      [ids[1], ids[2], ids[3]].toSorted(),
    );
  });

  it("refuses operands that cancel", async () => {
    expect.hasAssertions();

    await placeSense(database, ids[0], sparse({ 0: 1 }));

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

    await placeSense(database, ids[0], sparse({ 0: 1 }));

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

      const word = await senseIdOf(database, "word", "verb", 0);
      const swap = await senseIdOf(database, "swap", "noun", 0);
      const encyclopaedia = await senseIdOf(
        database,
        "encyclopaedia",
        "noun",
        0,
      );
      const target = await senseIdOf(database, "able", "verb", 1);
      const man = sparse({ 0: 1 });
      const woman = unit(sparse({ 0: 1, 1: 1 }));
      const king = sparse({ 2: 1 });

      await placeSense(database, word, man);
      await placeSense(database, swap, woman);
      await placeSense(database, encyclopaedia, king);
      await placeSense(
        database,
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

    await placeSense(database, ids[0], sparse({ 0: 1 }));
    await placeSense(database, ids[1], unit(sparse({ 0: 1, 1: 0.5 })));
    await placeSense(database, ids[2], unit(sparse({ 0: 1, 2: 1 })));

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

    await placeSense(database, ids[0], sparse({ 0: 1 }), {
      model: "other/model",
    });

    await expect(
      probe.probe({ operands: [{ sense: ids[0] ?? "" }] }),
    ).rejects.toThrow(SenseNotEmbeddedError);
  });

  it("weighs operands by direction, not raw length", async () => {
    expect.hasAssertions();

    await placeSense(database, ids[0], sparse({ 0: 100 }));
    await placeSense(database, ids[1], sparse({ 1: 0.01 }));
    await placeSense(database, ids[2], unit(sparse({ 0: 1, 1: 1 })));
    await placeSense(database, ids[3], sparse({ 0: 1 }));

    const [best] = await probe.probe({
      operands: [{ sense: ids[0] ?? "" }, { sense: ids[1] ?? "" }],
    });

    expect(best?.senseId).toBe(ids[2]);
    expect(best?.distance).toBeCloseTo(0, 3);
  });

  it("refuses operands that cancel to within the stored precision", async () => {
    expect.hasAssertions();

    await placeSense(database, ids[0], sparse({ 0: 1 }));
    await placeSense(database, ids[1], unit(sparse({ 0: 1, 1: 0.0002 })));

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
