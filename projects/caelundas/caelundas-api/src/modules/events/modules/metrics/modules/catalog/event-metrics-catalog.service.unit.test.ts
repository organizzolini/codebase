import { BadRequestException } from "@nestjs/common";
import { getEntityManagerToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createSeedCatalog,
  createSeedRows,
  createSeedTrees,
  SEEDED_METRIC_SLUGS,
} from "../../../../../../../testing/metric-catalog";
import { EventsService } from "../../../../events.service";
import { METRIC_ORDER } from "../measures/event-metrics-measures.constants";
import { EventMetricsMeasuresService } from "../measures/event-metrics-measures.service";

import { EventMetricUnit } from "./event-metric-unit.entities";
import { EventMetricsCatalogBuilderService } from "./event-metrics-catalog-builder.service";
import { EventMetricsCatalogService } from "./event-metrics-catalog.service";

const select = vi.fn<(sql: string, ...rest: unknown[]) => Promise<unknown[]>>();
const findTrees = vi.fn<() => Promise<unknown[]>>();
const manager = { getTreeRepository: () => ({ findTrees }) };

/** Answers each of the two statements with the seeded rows. */
function answerSeed(): void {
  const rows = createSeedRows();

  findTrees.mockResolvedValue(createSeedTrees());
  select.mockImplementation(async (sql): Promise<unknown[]> => {
    await Promise.resolve();

    return sql.includes("from measures") ? rows.measures : rows.metrics;
  });
}

/** The value, failing the test when there is none. */
function only<Value>(value: undefined | Value): Value {
  if (value === undefined) {
    throw new Error("The seeded rows lack a row the test needs");
  }

  return value;
}

describe(EventMetricsCatalogService, () => {
  let service: EventMetricsCatalogService;

  beforeEach(async () => {
    select.mockReset();
    findTrees.mockReset();
    answerSeed();
    ({ instance: service } = await buildTestingModule(
      EventMetricsCatalogService,
      {
        providers: [
          EventMetricsCatalogBuilderService,
          EventMetricsMeasuresService,
          { provide: EventsService, useValue: { select } },
          { provide: getEntityManagerToken(), useValue: manager },
        ],
      },
    ));
  });

  it("loads the catalog once and keeps it", async () => {
    expect.hasAssertions();

    const first = await service.getCatalog();
    const second = await service.getCatalog();

    expect(second).toBe(first);
    expect(first.metrics.size).toBe(18);
    expect(select).toHaveBeenCalledTimes(2);
  });

  it("reads the tables again after a reload", async () => {
    expect.hasAssertions();

    await service.getCatalog();
    service.reload();
    await service.getCatalog();

    expect(select).toHaveBeenCalledTimes(4);
  });

  it("tries again after a load that failed", async () => {
    expect.hasAssertions();

    select.mockRejectedValueOnce(new Error("no connection"));

    await expect(service.getCatalog()).rejects.toThrow("no connection");

    answerSeed();

    await expect(service.getCatalog()).resolves.toHaveProperty("metrics");
  });

  it("describes the catalog for the GraphQL query", async () => {
    expect.hasAssertions();

    const described = await service.describe();

    expect(described.metrics).toHaveLength(18);
    expect(described.measures).toHaveLength(18);
  });

  describe("flattenExpressionTrees", () => {
    it("lists every node of the trees with its parent's id", () => {
      expect.hasAssertions();

      const flat = service.flattenExpressionTrees(createSeedTrees());
      const seeded = createSeedRows().expressions;
      const byId = (rows: typeof flat): typeof flat =>
        rows.toSorted((left, right) => left.id.localeCompare(right.id));

      expect(byId(flat)).toStrictEqual(byId(seeded));
    });

    it("reads a node with no children and no optional parts", () => {
      expect.hasAssertions();

      expect(
        service.flattenExpressionTrees([
          { id: "a", kind: "measure", position: 0 } as never,
        ]),
      ).toStrictEqual([
        {
          id: "a",
          kind: "measure",
          measure_id: null,
          metric_id: null,
          operator: null,
          parent_id: null,
          position: 0,
        },
      ]);
    });
  });

  describe("resolveMetrics", () => {
    it("answers each metric once, in the order given", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();

      expect(
        service
          .resolveMetrics(catalog, [
            "progressive-events",
            "events",
            "progressive-events",
          ])
          .map(({ slug }) => slug),
      ).toStrictEqual(["progressive-events", "events"]);
    });

    it("resolves a renamed slug, and the merged one, to today's metric, once", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();

      expect(
        service
          .resolveMetrics(catalog, [
            "instants",
            "spans",
            "total-duration",
            "progressive-duration",
            "duration",
          ])
          .map(({ slug }) => slug),
      ).toStrictEqual(["perfective-events", "progressive-events", "duration"]);
    });

    it("refuses an unknown slug, naming the ones there are", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();

      expect(() =>
        service.resolveMetrics(catalog, ["events", "TOTAL_DURATION_MINUTES"]),
      ).toThrow(BadRequestException);
      expect(() => service.resolveMetrics(catalog, ["nothing"])).toThrow(
        /Unknown metric "nothing"; the metrics are events, unique-names/u,
      );
    });
  });

  describe("describeCatalog", () => {
    it("lists the measures and each metric with the measures it reads, in the picker's order", () => {
      expect.hasAssertions();

      const described = service.describeCatalog(createSeedCatalog());

      expect(described.measures).toHaveLength(18);
      expect(
        described.measures.find(
          ({ slug }) => slug === "median-progressive-duration",
        ),
      ).toStrictEqual({
        icon: "hash",
        name: "median-progressive-duration",
        note: "median-progressive-duration",
        slug: "median-progressive-duration",
        unit: EventMetricUnit.DURATION,
      });
      expect(described.metrics.map(({ slug }) => slug)).toStrictEqual(
        SEEDED_METRIC_SLUGS,
      );
      expect(
        described.metrics.find(({ slug }) => slug === "average-duration"),
      ).toStrictEqual({
        additive: false,
        icon: "hash",
        measures: ["duration", "progressive-events"],
        name: "average-duration",
        note: "average-duration",
        slug: "average-duration",
        unit: EventMetricUnit.DURATION,
      });
      expect(
        described.metrics
          .filter(({ unit }) => unit === EventMetricUnit.NONE)
          .map(({ slug }) => slug),
      ).toHaveLength(4);
      expect(
        described.metrics.find(({ slug }) => slug === "first-start")?.unit,
      ).toBe(EventMetricUnit.INSTANT);
      expect(
        described.metrics.find(({ slug }) => slug === "events")?.unit,
      ).toBe(EventMetricUnit.COUNT);
    });
  });

  describe("orderMetrics", () => {
    it("lists the metrics the order names as it does, then any other by slug", () => {
      expect.hasAssertions();

      const seeded = createSeedCatalog();
      const extra = only(seeded.metrics.get("events"));
      const metrics = new Map([
        ...seeded.metrics,
        ["aa-extra", { ...extra, slug: "aa-extra" }],
        ["zz-extra", { ...extra, slug: "zz-extra" }],
      ]);

      expect(
        service
          .orderMetrics({ measures: seeded.measures, metrics })
          .map(({ slug }) => slug),
      ).toStrictEqual([...METRIC_ORDER, "aa-extra", "zz-extra"]);
    });
  });

  describe("a catalog missing a metric of the order", () => {
    it("lists the others", () => {
      expect.hasAssertions();

      const seeded = createSeedCatalog();
      const metrics = new Map(
        [...seeded.metrics].filter(([slug]) => slug !== "events"),
      );

      expect(
        service
          .orderMetrics({ measures: seeded.measures, metrics })
          .map(({ slug }) => slug),
      ).toStrictEqual(METRIC_ORDER.filter((slug) => slug !== "events"));
    });
  });
});
