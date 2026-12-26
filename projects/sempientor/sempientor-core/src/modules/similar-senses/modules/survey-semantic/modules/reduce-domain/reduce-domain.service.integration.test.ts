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
} from "../../../../../../../testing/line-files";
import { IngestionModule } from "../../../../../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../../../../../core/modules/ingestion/ingestion.service";
import { VectorsService } from "../../../../../embed-senses/modules/vectors/vectors.service";
import { DeterministicModelService } from "../../../../../model/modules/deterministic-model/deterministic-model.service";
import {
  buildSimilarSensesSql,
  SenseNotEmbeddedError,
} from "../../../../similar-senses.constants";
import { SimilarSensesService } from "../../../../similar-senses.service";

import { PlaceAxesService } from "./modules/place-axes/place-axes.service";
import { ProbeExpressionsService } from "./modules/probe-points/modules/probe-expressions/probe-expressions.service";
import { UnknownSenseError } from "./modules/probe-points/probe-points.constants";
import { ProbePointsService } from "./modules/probe-points/probe-points.service";
import { EmptyDomainError, ZeroAxisError } from "./reduce-domain.constants";
import { ReduceDomainService } from "./reduce-domain.service";

import type { AxisInput } from "./reduce-domain.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine lexicon slice whose senses are reduced. */
const FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures/wiktionary/english-lexicon.jsonl",
);

/** The model every healthy embedding carries. */
const BASE_MODEL = "deterministic/text-hash";

/** The width of the stored vectors. */
const WIDTH = 4096;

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

describe(ReduceDomainService, () => {
  let vectorsService: VectorsService;

  let database: DatabaseTestingModule;
  let ids: string[];
  let reduce: ReduceDomainService;
  let similar: SimilarSensesService;

  /** An axis whose poles are single senses. */
  function axis(name: string, positive: string, negative: string): AxisInput {
    return {
      name,
      negative: [{ sense: negative }],
      positive: [{ sense: positive }],
    };
  }

  /** Gives a sense this vector, as the model that made it. */
  async function place(
    id: string | undefined,
    vector: number[],
  ): Promise<void> {
    await database.dataSource.query(
      `update senses set embedding = $2::halfvec(4096), embedding_model = $3,
              embedding_dimensions = $4, embedding_version = 'test' where id = $1`,
      [id, vectorsService.vectorLiteral(vector), BASE_MODEL, WIDTH],
    );
  }

  /** Senses of a part of speech, by id. */
  async function sensesOf(partOfSpeech: string): Promise<string[]> {
    const rows = await database.dataSource.query<{ id: string }[]>(
      `select s.id from senses s join words w on w.id = s.word_id
        where w.part_of_speech = $1 order by s.id`,
      [partOfSpeech],
    );

    return rows.map(({ id }) => id);
  }

  /** Places senses on the first four dimensions, as the poles of two axes. */
  async function placePoles(): Promise<void> {
    await place(ids[0], sparse({ 0: 1 }));
    await place(ids[1], sparse({ 1: 1 }));
    await place(ids[2], sparse({ 2: 1 }));
    await place(ids[3], sparse({ 3: 1 }));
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
    similar = new SimilarSensesService(
      database.dataSource,
      model,
      new VectorsService(),
    );

    reduce = new ReduceDomainService(
      database.dataSource,
      new PlaceAxesService(new ProbeExpressionsService()),
      new ProbePointsService(
        database.dataSource,
        model,
        similar,
        new ProbeExpressionsService(),
      ),
      similar,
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

  it("recovers known coordinates along two named axes", async () => {
    expect.hasAssertions();

    await placePoles();
    await place(ids[4], sparse({ 0: 0.6, 2: 0.8 }));
    await place(ids[5], unit(sparse({ 0: 0.3, 3: -0.4 })));
    await place(ids[6], sparse({ 4: 1 }));

    const { axes, points } = await reduce.reduceDomain({
      axes: [
        axis("first", ids[0] ?? "", ids[1] ?? ""),
        axis("second", ids[2] ?? "", ids[3] ?? ""),
      ],
      seeds: [{ sense: ids[4] ?? "" }],
    });
    const at = new Map(points.map((point) => [point.senseId, point]));

    expect(points).toHaveLength(7);
    expect(at.get(ids[4] ?? "")?.coordinates[0]).toBeCloseTo(0.6, 2);
    expect(at.get(ids[4] ?? "")?.coordinates[1]).toBeCloseTo(0.8, 2);
    expect(at.get(ids[5] ?? "")?.coordinates[0]).toBeCloseTo(0.6, 2);
    expect(at.get(ids[5] ?? "")?.coordinates[1]).toBeCloseTo(0.8, 2);
    // A sense identical to a pole sits at plus or minus one; an orthogonal one at zero.
    expect(at.get(ids[0] ?? "")?.coordinates[0]).toBeCloseTo(1, 3);
    expect(at.get(ids[1] ?? "")?.coordinates[0]).toBeCloseTo(-1, 3);
    expect(at.get(ids[3] ?? "")?.coordinates[1]).toBeCloseTo(-1, 3);
    expect(at.get(ids[6] ?? "")?.coordinates[0]).toBeCloseTo(0, 3);
    expect(at.get(ids[6] ?? "")?.coordinates[1]).toBeCloseTo(0, 3);

    expect(axes.map(({ name }) => name)).toStrictEqual(["first", "second"]);

    for (const [index, summary] of axes.entries()) {
      const values = points.map(({ coordinates }) => coordinates[index] ?? 0);
      const mean =
        values.reduce((sum, value) => sum + value, 0) / values.length;

      expect(summary.positiveCoordinate).toBeCloseTo(1, 3);
      expect(summary.negativeCoordinate).toBeCloseTo(-1, 3);
      expect(summary.poleDistance).toBeCloseTo(1, 3);
      expect(summary.maximum).toBe(Math.max(...values));
      expect(summary.minimum).toBe(Math.min(...values));
      expect(summary.mean).toBeCloseTo(mean, 12);
      expect(summary.spread).toBeGreaterThan(0);
    }

    expect(axes[0]?.positive).toStrictEqual([{ sense: ids[0], weight: 1 }]);
  });

  it("takes a probe expression as a pole", async () => {
    expect.hasAssertions();

    await placePoles();
    await place(ids[4], unit(sparse({ 0: 1, 2: 1 })));
    await place(ids[5], unit(sparse({ 0: 1, 1: 0.5 })));

    const second = axis("second", ids[2] ?? "", ids[3] ?? "");
    const seeds = [{ sense: ids[5] ?? "" }];
    const byExpression = await reduce.reduceDomain({
      axes: [
        {
          name: "mixed",
          negative: [{ sense: ids[1] ?? "" }],
          positive: [{ sense: ids[0] ?? "" }, { sense: ids[2] ?? "" }],
        },
        second,
      ],
      seeds,
    });
    const byPlacedSense = await reduce.reduceDomain({
      axes: [axis("mixed", ids[4] ?? "", ids[1] ?? ""), second],
      seeds,
    });

    expect(byExpression.points).toHaveLength(6);

    for (const point of byExpression.points) {
      const other = byPlacedSense.points.find(
        ({ senseId }) => senseId === point.senseId,
      );

      expect(other?.coordinates[0]).toBeCloseTo(point.coordinates[0] ?? 0, 2);
    }
  });

  it("takes the senses nearest the seeds, nearest first, up to the size", async () => {
    expect.hasAssertions();

    await placePoles();
    await place(ids[4], unit(sparse({ 0: 1, 5: 0.1 })));
    await place(ids[5], unit(sparse({ 0: 1, 5: 0.5 })));
    await place(ids[6], unit(sparse({ 0: 1, 5: 2 })));
    await place(ids[7], sparse({ 5: 1 }));

    const { points } = await reduce.reduceDomain({
      axes: [
        axis("first", ids[0] ?? "", ids[1] ?? ""),
        axis("second", ids[2] ?? "", ids[3] ?? ""),
      ],
      seeds: [{ sense: ids[0] ?? "" }],
      size: 4,
    });

    expect(points.map(({ senseId }) => senseId)).toStrictEqual([
      ids[0],
      ids[4],
      ids[5],
      ids[6],
    ]);
    expect(points[0]).toMatchObject({
      lemma: expect.any(String) as string,
      partOfSpeech: expect.any(String) as string,
    });
  });

  it("keeps only senses of the part of speech asked for", async () => {
    expect.hasAssertions();

    const adjectives = await sensesOf("adj");
    const verbs = await sensesOf("verb");

    await placePoles();
    await place(adjectives[0], unit(sparse({ 0: 1, 5: 0.1 })));
    await place(verbs[0], unit(sparse({ 0: 1, 5: 0.2 })));
    await place(adjectives[1], unit(sparse({ 0: 1, 5: 0.9 })));

    const input = {
      axes: [
        axis("first", ids[0] ?? "", ids[1] ?? ""),
        axis("second", ids[2] ?? "", ids[3] ?? ""),
      ],
      seeds: [{ sense: ids[0] ?? "" }],
    };
    const { points } = await reduce.reduceDomain({
      ...input,
      partOfSpeech: "adj",
    });

    expect(points.map(({ partOfSpeech }) => partOfSpeech)).toStrictEqual([
      "adj",
      "adj",
    ]);
    expect(points.map(({ senseId }) => senseId)).toStrictEqual([
      adjectives[0],
      adjectives[1],
    ]);
    await expect(
      reduce.reduceDomain({ ...input, partOfSpeech: "adj", size: 1 }),
    ).resolves.toMatchObject({ points: [{ senseId: adjectives[0] }] });
    await expect(
      reduce.reduceDomain({ ...input, partOfSpeech: "adv" }),
    ).rejects.toThrow(EmptyDomainError);
    await expect(
      reduce.reduceDomain({ ...input, partOfSpeech: "adv", size: 7 }),
    ).rejects.toThrow('"adv", so a domain of 7 has no sense');
    await expect(
      reduce.reduceDomain({ ...input, partOfSpeech: "verb", size: 1 }),
    ).resolves.toMatchObject({ points: [{ senseId: verbs[0] }] });
  });

  it("is deterministic: the same input twice gives identical output", async () => {
    expect.hasAssertions();

    await placePoles();
    await place(ids[4], sparse({ 0: 0.6, 2: 0.8 }));
    await place(ids[5], sparse({ 1: 0.6, 3: 0.8 }));

    const input = {
      axes: [
        axis("first", ids[0] ?? "", ids[1] ?? ""),
        axis("second", ids[2] ?? "", ids[3] ?? ""),
      ],
      seeds: [{ sense: ids[4] ?? "" }],
    };
    const first = await reduce.reduceDomain(input);
    const second = await reduce.reduceDomain(input);

    expect(JSON.stringify(second)).toBe(JSON.stringify(first));
  });

  it("places poles at sixty degrees on a scale of half their separation", async () => {
    expect.hasAssertions();

    // Unit poles at 60 degrees are exactly one apart, so the divisor 2 / L is 2.
    await place(ids[0], sparse({ 0: 1 }));
    await place(ids[1], sparse({ 0: 0.5, 1: Math.sqrt(0.75) }));
    await place(ids[2], sparse({ 2: 1 }));
    await place(ids[3], sparse({ 3: 1 }));
    await place(ids[4], sparse({ 1: 1 }));
    await place(ids[5], sparse({ 4: 1 }));

    const { axes } = await reduce.reduceDomain({
      axes: [
        axis("wide", ids[0] ?? "", ids[1] ?? ""),
        axis("plain", ids[2] ?? "", ids[3] ?? ""),
      ],
      seeds: [{ sense: ids[0] ?? "" }],
    });

    // Coordinates 1, -1, 0, 0, -sqrt(3), 0 and 0, 0, 1, -1, 0, 0.
    expect(axes[0]?.poleDistance).toBeCloseTo(0.5, 3);
    expect(axes[0]?.minimum).toBeCloseTo(-Math.sqrt(3), 2);
    expect(axes[0]?.maximum).toBeCloseTo(1, 3);
    expect(axes[0]?.mean).toBeCloseTo(-0.288_675, 2);
    expect(axes[0]?.spread).toBeCloseTo(Math.sqrt(0.75), 2);
    expect(axes[1]?.poleDistance).toBeCloseTo(1, 3);
    expect(axes[1]?.minimum).toBeCloseTo(-1, 3);
    expect(axes[1]?.maximum).toBeCloseTo(1, 3);
    expect(axes[1]?.mean).toBeCloseTo(0, 3);
    expect(axes[1]?.spread).toBeCloseTo(Math.sqrt(1 / 3), 3);
  });

  it("measures coordinates in pole units, so close poles widen the range past one", async () => {
    expect.hasAssertions();

    await place(ids[0], sparse({ 0: 1 }));
    await place(ids[1], sparse({ 0: Math.cos(0.1), 1: Math.sin(0.1) }));
    await place(ids[2], sparse({ 2: 1 }));
    await place(ids[3], sparse({ 3: 1 }));
    await place(ids[4], sparse({ 1: 1 }));

    const { axes, points } = await reduce.reduceDomain({
      axes: [
        axis("close", ids[0] ?? "", ids[1] ?? ""),
        axis("plain", ids[2] ?? "", ids[3] ?? ""),
      ],
      seeds: [{ sense: ids[0] ?? "" }],
    });
    const orthogonal = points.find(({ senseId }) => senseId === ids[4]);

    expect(axes[0]?.poleDistance).toBeCloseTo(0.005, 3);
    expect(orthogonal?.coordinates[0]).toBeLessThan(-15);
    expect(axes[0]?.minimum).toBeLessThan(-15);
  });

  describe("domains beyond the old pool", () => {
    /** Places senses by their cosine to the first axis, adjectives farthest and all distinct. */
    async function placeByCosine(): Promise<{
      adjectives: string[];
      rest: string[];
    }> {
      const rows = await database.dataSource.query<
        { id: string; partOfSpeech: string }[]
      >(
        `select s.id, w.part_of_speech as "partOfSpeech" from senses s
           join words w on w.id = s.word_id order by s.id`,
      );
      const adjectives = rows
        .filter(({ partOfSpeech }) => partOfSpeech === "adj")
        .map(({ id }) => id);
      const rest = rows
        .filter(({ partOfSpeech }) => partOfSpeech !== "adj")
        .map(({ id }) => id);

      // Cosines 0.99 down by 0.0012, far enough apart to survive halfvec rounding.
      for (const [index, id] of rest.entries()) {
        const cosine = 0.99 - index * 0.0012;

        await place(id, sparse({ 0: cosine, 1: Math.sqrt(1 - cosine ** 2) }));
      }

      for (const [index, id] of adjectives.entries()) {
        const cosine = 0.2 - index * 0.0012;

        await place(id, sparse({ 0: cosine, 1: Math.sqrt(1 - cosine ** 2) }));
      }

      return { adjectives, rest };
    }

    it(
      "returns size senses of the part of speech although hundreds of others are nearer",
      async () => {
        expect.hasAssertions();

        await database.dataSource.query(
          `insert into senses (id, word_id, position, gloss, examples)
         select gen_random_uuid(), word_id, position + 1000 * n, gloss || ' (variant ' || n || ')', examples
           from senses cross join generate_series(1, 12) as n`,
        );

        try {
          const { adjectives, rest } = await placeByCosine();
          const input = {
            axes: [
              axis("first", rest[0] ?? "", adjectives[0] ?? ""),
              axis("second", rest[1] ?? "", adjectives[1] ?? ""),
            ],
            seeds: [{ sense: rest[0] ?? "" }],
          };

          // More senses are nearer the seed than the old pool of 100 held.
          expect(rest.length).toBeGreaterThan(500);
          expect(adjectives.length).toBeGreaterThan(40);

          const adjectiveDomain = await reduce.reduceDomain({
            ...input,
            partOfSpeech: "adj",
            size: 40,
          });

          expect(
            adjectiveDomain.points.map(({ senseId }) => senseId),
          ).toStrictEqual(adjectives.slice(0, 40));
          expect(
            adjectiveDomain.points.every(
              ({ partOfSpeech }) => partOfSpeech === "adj",
            ),
          ).toBe(true);

          const wide = await reduce.reduceDomain({ ...input, size: 500 });

          expect(wide.points.map(({ senseId }) => senseId)).toStrictEqual(
            rest.slice(0, 500),
          );

          // The funnel itself: a pool past 100, and a count the pool must cover.
          const funnel = await similar.findSimilar({
            count: 150,
            point: sparse({ 0: 1 }),
            pool: 300,
          });

          expect(funnel.map(({ senseId }) => senseId)).toStrictEqual(
            rest.slice(0, 150),
          );
          await expect(
            similar.findSimilar({ count: 101, point: sparse({ 0: 1 }) }),
          ).rejects.toThrow("cannot exceed");
        } finally {
          await database.dataSource.query(
            "delete from senses where position >= 1000",
          );
        }
      },
      CONTAINER_TIMEOUT_MILLISECONDS,
    );

    it("keeps the ordered index scan under a part of speech filter", async () => {
      expect.hasAssertions();

      await place(ids[0], sparse({ 0: 1 }));
      await place(ids[1], sparse({ 1: 1 }));

      const plan = await database.dataSource.transaction(async (manager) => {
        // A table this small is scanned in order unless the sequential scan is ruled out.
        await manager.query("set local enable_seqscan = off");

        return manager.query<Record<string, unknown>[]>(
          `explain (format json) ${buildSimilarSensesSql(500, true)}`,
          [
            vectorsService.vectorLiteral(sparse({ 0: 1 })),
            BASE_MODEL,
            WIDTH,
            null,
            5,
            "adj",
          ],
        );
      });

      expect(JSON.stringify(plan)).toContain("senses_embedding_slice");
    });
  });

  describe("refusals", () => {
    /** A valid input to spoil one part of. */
    function valid(): {
      axes: [AxisInput, AxisInput];
      seeds: { sense: string }[];
    } {
      return {
        axes: [
          axis("first", ids[0] ?? "", ids[1] ?? ""),
          axis("second", ids[2] ?? "", ids[3] ?? ""),
        ],
        seeds: [{ sense: ids[0] ?? "" }],
      };
    }

    it("refuses axes outside two to five, repeated names and a size out of bounds", async () => {
      expect.hasAssertions();

      const { axes, seeds } = valid();
      const extra = (name: string): AxisInput =>
        axis(name, ids[4] ?? "", ids[5] ?? "");
      const tooMany = [
        ...axes,
        extra("third"),
        extra("fourth"),
        extra("fifth"),
        extra("sixth"),
      ];

      await expect(
        reduce.reduceDomain({ axes: axes.slice(0, 1), seeds }),
      ).rejects.toThrow(ZodError);
      await expect(
        reduce.reduceDomain({ axes: tooMany, seeds }),
      ).rejects.toThrow(ZodError);
      await expect(
        reduce.reduceDomain({
          axes: [axes[0], { ...axes[1], name: "FIRST" }],
          seeds,
        }),
      ).rejects.toThrow("unique");

      for (const size of [0, 1001]) {
        await expect(
          reduce.reduceDomain({ axes, seeds, size }),
        ).rejects.toThrow(ZodError);
      }
    });

    it("refuses poles that coincide, as one sense or as expressions", async () => {
      expect.hasAssertions();

      await placePoles();

      const { axes, seeds } = valid();

      await expect(
        reduce.reduceDomain({
          axes: [axis("same", ids[0] ?? "", ids[0] ?? ""), axes[1]],
          seeds,
        }),
      ).rejects.toThrow(ZeroAxisError);

      await place(ids[4], sparse({ 0: Math.cos(0.04), 1: Math.sin(0.04) }));

      await expect(
        reduce.reduceDomain({
          axes: [axis("near", ids[0] ?? "", ids[4] ?? ""), axes[1]],
          seeds,
        }),
      ).rejects.toThrow(ZeroAxisError);
      await expect(
        reduce.reduceDomain({
          axes: [
            {
              name: "same",
              negative: [{ sense: ids[0] ?? "" }, { sense: ids[1] ?? "" }],
              positive: [{ sense: ids[1] ?? "" }, { sense: ids[0] ?? "" }],
            },
            axes[1],
          ],
          seeds,
        }),
      ).rejects.toThrow('The poles of the axis "same"');
    });

    it("refuses an unknown pole or seed, or one with no embedding", async () => {
      expect.hasAssertions();

      await placePoles();

      const { axes, seeds } = valid();

      await expect(
        reduce.reduceDomain({
          axes: [axis("lost", "missing-lemma", ids[1] ?? ""), axes[1]],
          seeds,
        }),
      ).rejects.toThrow(UnknownSenseError);
      await expect(
        reduce.reduceDomain({
          axes: [axis("bare", ids[7] ?? "", ids[1] ?? ""), axes[1]],
          seeds,
        }),
      ).rejects.toThrow(SenseNotEmbeddedError);
      await expect(
        reduce.reduceDomain({ axes, seeds: [{ sense: "missing-lemma" }] }),
      ).rejects.toThrow(UnknownSenseError);
      await expect(
        reduce.reduceDomain({ axes, seeds: [{ sense: ids[7] ?? "" }] }),
      ).rejects.toThrow(SenseNotEmbeddedError);
    });
  });
});
