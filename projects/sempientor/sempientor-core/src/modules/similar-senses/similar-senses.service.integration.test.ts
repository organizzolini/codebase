import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { GraphRunsService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  BASE_MODEL,
  clearSenses,
  placeSense,
} from "../../../testing/database/embeddings";
import { ingestLines, senseIds } from "../../../testing/database/lexicon";
import {
  SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS,
  startSempientorDatabase,
} from "../../../testing/database/sempientor-database";
import { readFixtureLines, removeLineFiles } from "../../../testing/line-files";
import { sparse, WIDTH } from "../../../testing/vectors";
import { IngestionModule } from "../core/modules/ingestion/ingestion.module";
import { EmbedSensesService } from "../embed-senses/embed-senses.service";
import { VectorsService } from "../embed-senses/modules/vectors/vectors.service";
import { DeterministicModelService } from "../model/modules/deterministic-model/deterministic-model.service";

import {
  buildSimilarSensesSql,
  CANDIDATE_COUNT,
  SEARCH_SETTINGS_SQL,
  SenseNotEmbeddedError,
} from "./similar-senses.constants";
import { SimilarSensesService } from "./similar-senses.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Building and indexing a thousand full-width vectors takes longer than the default. */
const SLOW_TEST_TIMEOUT_MILLISECONDS = 60_000;

/** A dimension outside the 1024 the index covers. */
const OUTSIDE_SLICE = 2000;

/** Senses placed at known angles from the first sense. */
const FAN_SENSES = 5;

/** The angle in radians between matches placed on a fan. */
const STEP = 0.1;

/** A unit vector at `angle` radians from the first axis, in the first two. */
function fan(angle: number): number[] {
  return sparse({ 0: Math.cos(angle), 1: Math.sin(angle) });
}

describe(SimilarSensesService, () => {
  let vectorsService: VectorsService;

  let database: DatabaseTestingModule;
  let ids: string[];
  let search: SimilarSensesService;

  /** The senses that full-vector search alone puts nearest the vector. */
  async function exactNearest(
    vector: number[],
    exclude: null | string,
    count: number,
  ): Promise<string[]> {
    const rows = await database.dataSource.query<{ id: string }[]>(
      `select id from senses
        where embedding is not null and embedding_model = $2
          and embedding_dimensions = $3 and ($4::uuid is null or id <> $4::uuid)
        order by embedding <=> $1::halfvec(4096), id limit $5`,
      [vectorsService.vectorLiteral(vector), BASE_MODEL, WIDTH, exclude, count],
    );

    return rows.map(({ id }) => id);
  }

  beforeAll(async () => {
    ({ instance: vectorsService } = await buildTestingModule(VectorsService));

    database = await startSempientorDatabase(IngestionModule);

    const lines = await readFixtureLines("wiktionary/english-lexicon.jsonl");

    await ingestLines(database, lines);
    ids = await senseIds(database);
    search = new SimilarSensesService(
      database.dataSource,
      new DeterministicModelService(),
      new VectorsService(),
    );
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await clearSenses(database);
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  it("returns the matches of a sense in cosine order, leaving the sense itself out", async () => {
    expect.hasAssertions();
    expect(ids.length).toBeGreaterThan(FAN_SENSES + 3);

    await placeSense(database, ids[0] ?? "", fan(0));
    // Placed out of order so the result order cannot be insertion or id order.
    for (const rank of [3, 1, 5, 2, 4]) {
      await placeSense(database, ids[rank] ?? "", fan(rank * STEP));
    }

    const found = await search.findSimilar({ count: 4, senseId: ids[0] ?? "" });

    expect(found.map(({ senseId }) => senseId)).toStrictEqual([
      ids[1],
      ids[2],
      ids[3],
      ids[4],
    ]);

    for (const [index, { similarity }] of found.entries()) {
      expect(similarity).toBeCloseTo(Math.cos((index + 1) * STEP), 2);
    }
  });

  it("answers a point query with the nearest senses, none excluded", async () => {
    expect.hasAssertions();

    for (const rank of [2, 0, 1]) {
      await placeSense(database, ids[rank] ?? "", fan(rank * STEP));
    }

    const found = await search.findSimilar({ count: 3, point: fan(0) });

    expect(found.map(({ senseId }) => senseId)).toStrictEqual([
      ids[0],
      ids[1],
      ids[2],
    ]);
    expect(found[0]?.similarity).toBeCloseTo(1, 3);
  });

  it("embeds a text through the model and finds the sense written from it", async () => {
    expect.hasAssertions();

    await new EmbedSensesService(
      database.dataSource,
      new DeterministicModelService(),
      database.module.get(GraphRunsService),
      new VectorsService(),
    ).embedSenses();

    const [sense] = await database.dataSource.query<
      { document: string; id: string }[]
    >(
      `select s.id, w.lemma || ' (' || w.part_of_speech || '): ' || s.gloss as document
         from senses s join words w on w.id = s.word_id order by s.id limit 1`,
    );
    const found = await search.findSimilar({
      count: 5,
      text: sense?.document ?? "",
    });

    expect(found).toHaveLength(5);
    expect(found[0]?.senseId).toBe(sense?.id);
    expect(found[0]?.similarity).toBeGreaterThan(0.999);
  });

  it(
    "matches exact full-vector search when the right answer is among the candidates",
    async () => {
      expect.hasAssertions();

      // Six variants of every sense, so the index slice has to pick 100 of several hundred.
      await database.dataSource.query(
        `insert into senses (id, word_id, position, gloss, examples)
       select gen_random_uuid(), word_id, position + 1000 * n, gloss || ' (variant ' || n || ')', examples
         from senses cross join generate_series(1, 6) as n`,
      );

      try {
        await new EmbedSensesService(
          database.dataSource,
          new DeterministicModelService(),
          database.module.get(GraphRunsService),
          new VectorsService(),
        ).embedSenses();

        // Ten senses fan out from the query among hundreds of unrelated hash vectors,
        // so the answer is inside the slice's 100 candidates.
        for (let rank = 0; rank <= 9; rank += 1) {
          await placeSense(database, ids[rank] ?? "", fan(rank * 0.02));
        }

        const found = await search.findSimilar({
          count: 9,
          senseId: ids[0] ?? "",
        });

        await expect(
          database.dataSource.query(
            "select count(*) > 300 as many from senses",
          ),
        ).resolves.toStrictEqual([{ many: true }]);
        expect(found.map(({ senseId }) => senseId)).toStrictEqual(
          await exactNearest(fan(0), ids[0] ?? "", 9),
        );
        expect(found.map(({ senseId }) => senseId)).toStrictEqual(
          ids.slice(1, 10),
        );
      } finally {
        await database.dataSource.query(
          "delete from senses where position >= 1000",
        );
      }
    },
    SLOW_TEST_TIMEOUT_MILLISECONDS,
  );

  it("re-ranks the slice's candidates on the full vector when the two orders differ", async () => {
    expect.hasAssertions();

    const [sliceFirst, fullFirst, unrelated] = ids as [string, string, string];
    const query = sparse({ 0: 0.6, [OUTSIDE_SLICE]: 0.8 });

    // Same direction as the query inside the slice, but only 0.6 on the full vector.
    await placeSense(database, sliceFirst, sparse({ 0: 1 }));
    // Close to the query on the full vector, a little off it inside the slice.
    await placeSense(
      database,
      fullFirst,
      sparse({ 0: 0.5, 1: 0.1, [OUTSIDE_SLICE]: 0.86 }),
    );
    await placeSense(database, unrelated, sparse({ 5: 1 }));

    const sliceOrder = await database.dataSource.query<{ id: string }[]>(
      `select id from senses where embedding is not null
        order by l2_normalize(subvector(embedding, 1, 1024))::halfvec(1024)
                 <=> l2_normalize(subvector($1::halfvec(4096), 1, 1024))::halfvec(1024)
        limit 3`,
      [vectorsService.vectorLiteral(query)],
    );
    const found = await search.findSimilar({ count: 3, point: query });

    expect(sliceOrder.map(({ id }) => id)).toStrictEqual([
      sliceFirst,
      fullFirst,
      unrelated,
    ]);
    expect(found.map(({ senseId }) => senseId)).toStrictEqual([
      fullFirst,
      sliceFirst,
      unrelated,
    ]);
    expect(found[0]?.similarity).toBeCloseTo(0.988, 2);
    expect(found[1]?.similarity).toBeCloseTo(0.6, 2);
  });

  it("leaves out senses embedded by another model or at other dimensions", async () => {
    expect.hasAssertions();

    await placeSense(database, ids[0] ?? "", fan(0));
    await placeSense(database, ids[1] ?? "", fan(0.3));
    // Nearer than any current match, but not embedded the configured way.
    await placeSense(database, ids[2] ?? "", fan(0.01), {
      model: "retired/model",
    });
    await placeSense(database, ids[3] ?? "", fan(0.02), { dimensions: 2048 });
    await database.dataSource.query(
      "update senses set embedding_dimensions = null where id = $1",
      [ids[3]],
    );

    const found = await search.findSimilar({
      count: 10,
      senseId: ids[0] ?? "",
    });

    expect(found.map(({ senseId }) => senseId)).toStrictEqual([ids[1]]);
  });

  it(
    "still returns k current senses when most of the index holds another model",
    async () => {
      expect.hasAssertions();

      const model = new DeterministicModelService();

      await new EmbedSensesService(
        database.dataSource,
        model,
        database.module.get(GraphRunsService),
        new VectorsService(),
      ).embedSenses();
      await database.dataSource.query(
        "update senses set embedding_model = 'retired/model' where id <> all($1::uuid[])",
        [ids.slice(0, 30)],
      );

      const found = await search.findSimilar({
        count: 20,
        senseId: ids[0] ?? "",
      });

      expect(found).toHaveLength(20);
      expect(
        found.every(({ senseId }) => ids.slice(1, 30).includes(senseId)),
      ).toBe(true);
    },
    SLOW_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "searches through the HNSW index past rows of another model, matching exact search, and falls short without the settings",
    async () => {
      expect.hasAssertions();

      const wanted = 20;
      const [word] = await database.dataSource.query<{ id: string }[]>(
        "select id from words limit 1",
      );
      const wordId = word?.id;

      // A cluster of retired-model rows sits nearest the query, ahead of the current rows.
      await database.dataSource.query(
        `insert into senses (id, word_id, position, gloss, embedding, embedding_model,
                           embedding_dimensions, embedding_version)
       select gen_random_uuid(), $1::uuid, 5000 + n, 'bulk ' || n, v.vector, $2, 4096, 'test'
         from generate_series(1, 1000) n,
              lateral (
                select case
                  when n <= 300 then ('[' || cos(n * 0.0005) || ',' || sin(n * 0.0005) || repeat(',0', 4094) || ']')::halfvec(4096)
                  when n <= 330 then ('[' || cos(0.5 + (n - 300) * 0.01) || ',' || sin(0.5 + (n - 300) * 0.01) || repeat(',0', 4094) || ']')::halfvec(4096)
                  else (select array_agg((random() - 0.5)::real)::halfvec(4096) from generate_series(1, 4096) d where d > 0 * n)
                end as vector
              ) v(vector)`,
        [wordId, "retired/model"],
      );

      try {
        // Rows 301 to 330 are the current model's answers; the noise rows are current too.
        await database.dataSource.query(
          "update senses set embedding_model = $1 where position between 5301 and 6000",
          [BASE_MODEL],
        );
        await database.dataSource.query("analyze senses");

        const query = vectorsService.vectorLiteral(fan(0));
        const parameters = [query, BASE_MODEL, WIDTH, null, wanted];
        const searchThroughIndex = async (
          withSettings: boolean,
        ): Promise<string[]> =>
          database.dataSource.transaction(async (manager) => {
            await manager.query("set local enable_seqscan = off");

            if (withSettings) {
              await manager.query(SEARCH_SETTINGS_SQL, [
                String(CANDIDATE_COUNT),
              ]);
            }

            const rows = await manager.query<{ senseId: string }[]>(
              buildSimilarSensesSql(CANDIDATE_COUNT, false),
              parameters,
            );

            return rows.map(({ senseId }) => senseId);
          });

        const without = await searchThroughIndex(false);
        const funnel = await searchThroughIndex(true);

        // Under the default ef_search of 40 the scan stops among the retired cluster.
        expect(without.length).toBeLessThan(wanted);
        expect(funnel).toHaveLength(wanted);
        expect(funnel).toStrictEqual(await exactNearest(fan(0), null, wanted));
      } finally {
        await database.dataSource.query(
          "delete from senses where position >= 5000",
        );
      }
    },
    SLOW_TEST_TIMEOUT_MILLISECONDS,
  );

  it("leaves out senses with no embedding", async () => {
    expect.hasAssertions();

    await placeSense(database, ids[0] ?? "", fan(0));
    await placeSense(database, ids[1] ?? "", fan(0.2));

    const found = await search.findSimilar({ count: 10, point: fan(0) });

    expect(found.map(({ senseId }) => senseId)).toStrictEqual([ids[0], ids[1]]);
  });

  it("runs on the HNSW index, because it orders by the same expression", async () => {
    expect.hasAssertions();

    await placeSense(database, ids[0] ?? "", fan(0));
    await placeSense(database, ids[1] ?? "", fan(0.2));

    const plan = await database.dataSource.transaction(async (manager) => {
      // A table this small is scanned in order unless the sequential scan is ruled out.
      await manager.query("set local enable_seqscan = off");

      return manager.query<Record<string, unknown>[]>(
        `explain (format json) ${buildSimilarSensesSql(CANDIDATE_COUNT, false)}`,
        [vectorsService.vectorLiteral(fan(0)), BASE_MODEL, WIDTH, null, 5],
      );
    });

    expect(JSON.stringify(plan)).toContain("senses_embedding_slice");
  });

  it.each([0, 101, 1.5, -1])("rejects count = %s", async (count) => {
    expect.hasAssertions();
    await expect(
      search.findSimilar({ count, point: fan(0) }),
    ).rejects.toBeInstanceOf(ZodError);
  });

  it("rejects a point of the wrong width and a query naming more than one thing", async () => {
    expect.hasAssertions();
    await expect(
      search.findSimilar({ point: [1, 0, 0] }),
    ).rejects.toBeInstanceOf(ZodError);
    await expect(
      search.findSimilar({ senseId: ids[0] ?? "", text: "water" }),
    ).rejects.toBeInstanceOf(ZodError);
    await expect(
      search.findSimilar({ senseId: "not-a-uuid" }),
    ).rejects.toBeInstanceOf(ZodError);
  });

  it("refuses a sense that has no embedding by the configured model", async () => {
    expect.hasAssertions();

    await placeSense(database, ids[1] ?? "", fan(0), {
      model: "retired/model",
    });

    await expect(search.findSimilar({ senseId: ids[0] ?? "" })).rejects.toThrow(
      SenseNotEmbeddedError,
    );
    await expect(search.findSimilar({ senseId: ids[1] ?? "" })).rejects.toThrow(
      SenseNotEmbeddedError,
    );
  });
});
