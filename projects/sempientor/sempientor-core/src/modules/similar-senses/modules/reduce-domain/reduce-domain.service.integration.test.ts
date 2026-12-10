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
import { UnknownSenseError } from "../probe-points/probe-points.constants";
import { ProbePointsService } from "../probe-points/probe-points.service";

import { EmptyDomainError, ZeroAxisError } from "./reduce-domain.constants";
import { ReduceDomainService } from "./reduce-domain.service";

import type { AxisInput } from "./reduce-domain.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine lexicon slice whose senses are reduced. */
const FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures/english-lexicon.jsonl",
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
  let database: DatabaseTestingModule;
  let ids: string[];
  let reduce: ReduceDomainService;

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
      [id, vectorLiteral(vector), BASE_MODEL, WIDTH],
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
    const similar = new SimilarSensesService(database.dataSource, model);

    reduce = new ReduceDomainService(
      database.dataSource,
      new ProbePointsService(database.dataSource, model, similar),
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

      for (const size of [0, 101]) {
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
