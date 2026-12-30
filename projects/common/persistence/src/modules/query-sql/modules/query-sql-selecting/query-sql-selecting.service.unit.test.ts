import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QuerySqlBinder } from "../../query-sql.entities";

import { QuerySqlSelectingService } from "./query-sql-selecting.service";

import type { QuerySqlMeasure } from "../../query-sql.types";

const RANK: QuerySqlMeasure = {
  aggregate: "sum",
  name: "rank_sum",
  sql: `n."rank"`,
};

const HIGH: QuerySqlMeasure = {
  aggregate: "max",
  name: "high",
  sql: `n."rank"`,
};

const RANKS: QuerySqlMeasure = {
  aggregate: "count-distinct",
  name: "ranks",
  sql: `n."rank"`,
};

const MEAN = { measures: [RANK], slug: "mean", sql: `"rank_sum" / "count"` };

describe(QuerySqlSelectingService, () => {
  let service: QuerySqlSelectingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      QuerySqlSelectingService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlSelectingService);

    expect(instance).toBeInstanceOf(QuerySqlSelectingService);
  });

  // 🧪 Tests

  describe("collectMeasures", () => {
    it("lists a measure two metrics read once", () => {
      expect(
        service.collectMeasures([
          MEAN,
          { measures: [RANK, HIGH], slug: "share", sql: `"rank_sum" / "high"` },
        ]),
      ).toStrictEqual([RANK, HIGH]);
    });

    it("lists none without metrics", () => {
      expect(service.collectMeasures()).toStrictEqual([]);
    });

    it("refuses two measures of one name", () => {
      expect(() =>
        service.collectMeasures([
          MEAN,
          {
            measures: [{ ...RANK, aggregate: "max" }],
            slug: "top",
            sql: `"rank_sum"`,
          },
        ]),
      ).toThrow("Two measures are named rank_sum.");
    });
  });

  describe("compileMeasures", () => {
    it("aggregates each measure's term over the records", () => {
      expect(service.compileMeasures([RANK, HIGH, RANKS])).toStrictEqual([
        `sum(n."rank") as "rank_sum"`,
        `max(n."rank") as "high"`,
        `count(distinct n."rank") as "ranks"`,
      ]);
    });
  });

  describe("compileMeasureTotals", () => {
    it("aggregates each measure's column again", () => {
      expect(
        service.compileMeasureTotals([RANK], "g", (term) => term),
      ).toStrictEqual([`sum(g."rank_sum")::double precision as "rank_sum"`]);
    });

    it("counts distinct values by the column their term is grouped by", () => {
      expect(
        service.compileMeasureTotals([RANKS], "g", (term) =>
          term === RANKS.sql ? `"key_1"` : term,
        ),
      ).toStrictEqual([
        `count(distinct g."key_1")::double precision as "ranks"`,
      ]);
    });
  });

  describe("compileMetrics", () => {
    it("writes each metric's formula, a repeated one once", () => {
      expect(service.compileMetrics([MEAN, MEAN])).toStrictEqual(
        new Map([
          ["mean", `("rank_sum" / "count")::double precision as "mean"`],
        ]),
      );
    });
  });

  describe("compileColumns", () => {
    it("selects a term that is sorted by and read once", () => {
      const terms = [
        { direction: "asc", field: "name", term: `n."name"` },
        { direction: "asc", field: undefined, term: `n."id"` },
      ] as const;

      expect(
        service.compileColumns(
          terms,
          { label: () => `n."name"`, size: () => `n."size"` },
          { binder: new QuerySqlBinder(), id: `n."id"`, shown: [] },
        ),
      ).toStrictEqual({
        columns: [
          `n."id" as "id"`,
          `n."name" as "key_1"`,
          `n."size" as "column_2"`,
        ],
        joins: [],
        keys: [
          { direction: "asc", field: "name", name: `"key_1"` },
          { direction: "asc", field: undefined, name: `"id"` },
        ],
        read: [`, s."key_1" as "label"`, `, s."column_2" as "size"`],
      });
    });
  });
});
