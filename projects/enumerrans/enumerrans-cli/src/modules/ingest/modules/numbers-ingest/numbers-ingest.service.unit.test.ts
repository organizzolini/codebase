import { createHash } from "node:crypto";

import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import {
  ClassifyService,
  DivisorsService,
  FriendlinessService,
  SequencesService,
  SievesService,
  TAGS,
} from "@codebase/enumerrans-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CHUNK_SIZE } from "../../ingest.constants";

import { NUMBER_TAGS_TABLE, NUMBERS_TABLE } from "./numbers-ingest.constants";
import { NumbersIngestService } from "./numbers-ingest.service";

import type { IngestedNumber } from "./numbers-ingest.types";
import type { RangeContext } from "@codebase/enumerrans-core";
import type { EntityManager } from "typeorm";

const PROVIDERS = [
  ClassifyService,
  DivisorsService,
  FriendlinessService,
  SequencesService,
  SievesService,
];

/** An id for every catalog tag, as the catalog step returns them. */
const TAG_IDS = new Map<string, string>(
  TAGS.map(({ slug }) => [slug, `${slug}-id`]),
);

/** Every row, tag and edge to 10,000, as factorizing each number gave. */
const DIGEST_TO_10000 = "PXx0dMjZ3HE0gOGPMWpJkhsnnvj+E9xLpEzlkximM9E=";

describe(NumbersIngestService, () => {
  let service: NumbersIngestService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(NumbersIngestService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(NumbersIngestService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(NumbersIngestService, { providers: PROVIDERS });
  });

  it("builds the tables every number up to the maximum needs", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService, {
      providers: PROVIDERS,
    });

    expect(instance.compute(12)).toMatchObject({
      maximum: 12,
      range: { max: 12 },
    });
  });

  it("refuses a maximum past the published fates before any write", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService, {
      providers: PROVIDERS,
    });

    expect(() => instance.compute(1_000_001)).toThrow(RangeError);
  });

  it("drops rows past the maximum, then writes each table, never truncating", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService, {
      providers: PROVIDERS,
    });
    const manager = createMock<EntityManager>();

    await instance.write(manager, instance.compute(3), TAG_IDS);

    const statements = manager.query.mock.calls.map(
      ([sql]) => /(?:delete from|insert into) (\w+)/u.exec(sql)?.[1],
    );

    expect(statements).toStrictEqual([
      "aliquot_edges",
      "divisor_edges",
      "number_tags",
      "numbers",
      "numbers",
      "number_tags",
      "divisor_edges",
      "aliquot_edges",
    ]);
    expect(
      manager.query.mock.calls.some(([sql]) => sql.includes("truncate")),
    ).toBe(false);
  });

  // Each statement's last parameter is its chunk's last number. The slowest
  // passing CI run took 3.2 seconds, so the limit is about three times that.
  it("sends one chunk of numbers at a time, each table's parents first", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService, {
      providers: PROVIDERS,
    });
    const manager = createMock<EntityManager>();

    const source = instance.compute(CHUNK_SIZE + 1);
    // The largest number whose primes have been read, so whose row was built.
    let built = 0;
    const smallestPrime = new Proxy(source.range.smallestPrime, {
      get: (table, key) => {
        built = Math.max(built, Number(key));
        return table[Number(key)];
      },
    });
    const range = { ...source.range, smallestPrime };
    const sent: unknown[][] = [];
    const builtAtSend: number[] = [];
    manager.query.mockImplementation(async (_sql: string, parameters) => {
      sent.push(z.array(z.unknown()).parse(parameters));
      builtAtSend.push(built);
      return await Promise.resolve([]);
    });

    await instance.write(manager, { ...source, range }, TAG_IDS);
    // The first four drop rows past the maximum.
    const chunks = sent.slice(4);

    expect(chunks.map((parameters) => parameters.at(-1))).toStrictEqual([
      ...Array.from({ length: 4 }, () => CHUNK_SIZE),
      ...Array.from({ length: 4 }, () => CHUNK_SIZE + 1),
    ]);
    expect(chunks[0]?.[0]).toHaveLength(CHUNK_SIZE);
    expect(chunks[4]?.[0]).toHaveLength(1);
    // The second chunk is not built until the first is sent.
    expect(builtAtSend.slice(4, 8)).toStrictEqual(
      Array.from({ length: 4 }, () => CHUNK_SIZE),
    );
  }, 10_000);

  it("records Object as its injection type, as a circular import would", async () => {
    vi.resetModules();
    vi.doMock("@codebase/observability", async (importOriginal) => ({
      ...(await importOriginal<object>()),
      LoggerService: undefined,
    }));

    const { NumbersIngestService: Reloaded } =
      await import("./numbers-ingest.service");

    const types: unknown[] = Reflect.getMetadata("design:paramtypes", Reloaded);

    expect(types.at(-1)).toBe(Object);
    vi.doUnmock("@codebase/observability");
    vi.resetModules();
  });

  /** Hashes rows and edges in an order independent of the chunks. */
  function digestOf(
    chunks: readonly ReturnType<NumbersIngestService["numberRows"]>[],
  ): string {
    const hash = createHash("sha256");
    const byName = (object: object): object =>
      Object.fromEntries(
        Object.entries(object).toSorted(([a], [b]) => (a < b ? -1 : 1)),
      );
    for (const { row, tags } of chunks.flatMap(({ numbers }) => numbers)) {
      hash.update(`${JSON.stringify([byName(row), [...tags].toSorted()])}\n`);
    }
    const edges = [
      chunks
        .flatMap(({ divisorEdges }) => divisorEdges)
        .map(({ source, target }) => `${source}>${target}`),
      chunks
        .flatMap(({ aliquotEdges }) => aliquotEdges)
        .map(({ kind, source, target }) => `${kind}:${source}>${target}`),
    ];
    for (const edge of edges.flatMap((list) => list.toSorted())) {
      hash.update(`${edge}\n`);
    }

    return hash.digest("base64");
  }

  describe("ingestedNumber", () => {
    let source: ReturnType<NumbersIngestService["compute"]>;
    beforeAll(() => {
      source = service.compute(1000);
    });

    it("writes the arithmetic of 12 onto its row", () => {
      const { row, tags } = service.ingestedNumber(12, source);

      expect(row).toMatchObject({
        aliquotSum: "16",
        divisorCount: 6,
        divisorSum: "28",
        value: "12",
      });
      expect(tags.size).toBeGreaterThan(0);
    });

    it("leaves the length null and tags an open sequence unresolved", () => {
      const { row, tags } = service.ingestedNumber(276, source);

      expect(row.aliquotLength).toBeNull();
      expect(tags.has("unresolved")).toBe(true);
    });

    it("shows the fate of a sequence known to end past the limit", () => {
      const { row, tags } = service.ingestedNumber(840, source);

      expect(row.aliquotLength).toBeNull();
      expect(tags.has("terminates")).toBe(true);
    });

    it("counts the steps of a sequence that ends within the limit", () => {
      const { row, tags } = service.ingestedNumber(25, source);

      expect(row.aliquotLength).toBe(1);
      expect(tags.has("aspiring")).toBe(true);
    });
  });

  describe("numberRows", () => {
    it("builds one number per value of the chunk, with its edges", () => {
      const rows = service.numberRows(service.compute(12), 11, 12);

      expect(rows.numbers.map(({ row }) => row.value)).toStrictEqual([
        "11",
        "12",
      ]);
      expect(rows.divisorEdges).toContainEqual({ source: "6", target: "12" });
      expect(rows.aliquotEdges).toContainEqual({
        kind: "aliquot",
        source: "12",
        target: "16",
      });
    });

    it("gives 1 to 10,000 the same rows, tags and edges in any chunks", () => {
      const source = service.compute(10_000);

      expect(
        digestOf([
          service.numberRows(source, 1, 3000),
          service.numberRows(source, 3001, 10_000),
        ]),
      ).toBe(DIGEST_TO_10000);
    }, 30_000);
  });

  describe("numberTagsOf", () => {
    let last: readonly IngestedNumber[];

    beforeAll(() => {
      last = service.numberRows(service.compute(6), 6, 6).numbers;
    });

    it("writes one row per tag a number carries", () => {
      const tags = [...(last[0]?.tags ?? [])];
      const ids = new Map(tags.map((tag) => [tag, `${tag}-id`]));

      expect(service.numberTagsOf(last, ids)).toStrictEqual(
        tags.map((tag) => ({ tagId: `${tag}-id`, value: "6" })),
      );
    });

    it("refuses a tag the catalog has no row for", () => {
      expect(() => service.numberTagsOf(last, new Map())).toThrow(
        "The catalog has no row for",
      );
    });
  });

  describe("divisorEdgesOf", () => {
    let range: RangeContext;

    beforeAll(() => {
      ({ range } = service.compute(12));
    });

    it("writes one edge from n / p to n for each distinct prime p", () => {
      expect(service.divisorEdgesOf(12, range)).toStrictEqual([
        { source: "6", target: "12" },
        { source: "4", target: "12" },
      ]);
    });

    it("writes none for 1", () => {
      expect(service.divisorEdgesOf(1, range)).toStrictEqual([]);
    });
  });

  describe("aliquotEdgesOf", () => {
    let range: RangeContext;

    beforeAll(() => {
      ({ range } = service.compute(12));
    });

    it("writes both kinds for a composite", () => {
      expect(service.aliquotEdgesOf(12, range)).toHaveLength(2);
    });

    it("skips the quasi-aliquot edge of a prime, whose quasi sum is 0", () => {
      expect(service.aliquotEdgesOf(2, range)).toStrictEqual([
        { kind: "aliquot", source: "2", target: "1" },
      ]);
    });

    it("gives 1 no edge, since its aliquot sum is 0 and its quasi sum is -1", () => {
      expect(service.aliquotEdgesOf(1, range)).toStrictEqual([]);
    });
  });

  describe("syncChunkSql", () => {
    it("updates the other columns of a changed row", () => {
      expect(service.syncChunkSql(NUMBERS_TABLE)).toContain(
        "on conflict (value) do update set abundancy = excluded.abundancy",
      );
    });

    it("leaves a row that is all key as it is", () => {
      expect(service.syncChunkSql(NUMBER_TAGS_TABLE)).toContain(
        "on conflict (value, tag_id) do nothing",
      );
    });
  });
});
