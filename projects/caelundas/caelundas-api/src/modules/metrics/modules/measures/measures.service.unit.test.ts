import { BadRequestException } from "@nestjs/common";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createSeedCatalog,
  createSeedRows,
  createSeedTrees,
  SEEDED_METRIC_SLUGS,
} from "../../../../../testing/metrics/metric-catalog";

import {
  MEASURE_REGISTRY,
  METRIC_ORDER,
  OPERATORS,
} from "./measures.constants";
import { MeasuresService } from "./measures.service";
import { CatalogBuilderService } from "./modules/catalog-builder/catalog-builder.service";
import { MetricUnit } from "./modules/catalog-builder/metric-unit.entities";

const findMeasures = vi.fn<(options: unknown) => Promise<unknown[]>>();
const findMetrics = vi.fn<(options: unknown) => Promise<unknown[]>>();
const findTrees = vi.fn<() => Promise<unknown[]>>();
/** Answers each of the three reads with the seeded rows. */
function answerSeed(): void {
  const rows = createSeedRows();

  findMeasures.mockResolvedValue(rows.measures);
  findMetrics.mockResolvedValue(rows.metrics);
  findTrees.mockResolvedValue(createSeedTrees());
}

/** The value, failing the test when there is none. */
function only<Value>(value: undefined | Value): Value {
  if (value === undefined) {
    throw new Error("The seeded rows lack a row the test needs");
  }

  return value;
}

describe(MeasuresService, () => {
  let service: MeasuresService;

  beforeEach(async () => {
    findMeasures.mockReset();
    findMetrics.mockReset();
    findTrees.mockReset();
    answerSeed();
    ({ instance: service } = await buildTestingModule(MeasuresService, {
      providers: [
        CatalogBuilderService,
        {
          provide: getRepositoryToken(Measure),
          useValue: { find: findMeasures },
        },
        {
          provide: getRepositoryToken(Metric),
          useValue: { find: findMetrics },
        },
        {
          provide: getRepositoryToken(MetricExpression),
          useValue: { findTrees },
        },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeasuresService, {
      providers: [
        CatalogBuilderService,
        { provide: getRepositoryToken(Measure), useValue: {} },
        { provide: getRepositoryToken(Metric), useValue: {} },
        { provide: getRepositoryToken(MetricExpression), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(MeasuresService);
  });

  it("loads the catalog once and keeps it", async () => {
    expect.hasAssertions();

    const first = await service.getCatalog();
    const second = await service.getCatalog();

    expect(second).toBe(first);
    expect(first.metrics.size).toBe(18);
    expect(findMeasures).toHaveBeenCalledTimes(1);
    expect(findMeasures).toHaveBeenCalledWith({ order: { slug: "ASC" } });
  });

  it("reads the tables again after a reload", async () => {
    expect.hasAssertions();

    await service.getCatalog();
    service.reload();
    await service.getCatalog();

    expect(findTrees).toHaveBeenCalledTimes(2);
  });

  it("tries again after a load that failed", async () => {
    expect.hasAssertions();

    findMeasures.mockRejectedValueOnce(new Error("no connection"));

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

  describe("collectMeasures", () => {
    it("lists the measures a metric reads, through the metrics it reads, sorted", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();
      const slugs = (metrics: string[]): string[] =>
        service
          .collectMeasures(service.resolveMetrics(catalog, metrics), catalog)
          .map(({ slug }) => slug);

      expect(slugs(["average-duration"])).toStrictEqual([
        "duration",
        "progressive-events",
      ]);
      expect(slugs(["covered-percent"])).toStrictEqual([
        "covered-clipped-duration",
        "period-length",
      ]);
      expect(slugs(["events", "average-duration", "duration"])).toStrictEqual([
        "duration",
        "events",
        "progressive-events",
      ]);
    });
  });

  describe("collectMeasures over odd expressions", () => {
    it("reads a metric it meets twice once, and skips one the catalog lacks", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();
      const events = only(catalog.metrics.get("events"));
      const twice = {
        ...events,
        expression: {
          kind: "operator",
          operands: [
            { kind: "metric", slug: "duration" },
            { kind: "metric", slug: "duration" },
          ],
          operator: "add",
        },
      } as const;
      const lacking = {
        ...events,
        expression: { kind: "metric", slug: "nothing" },
      } as const;

      const unread = {
        ...events,
        expression: { kind: "measure", slug: "nothing" },
      } as const;

      expect(
        service
          .collectMeasures([twice, lacking], catalog)
          .map(({ slug }) => slug),
      ).toStrictEqual(["duration"]);
      expect(service.collectMeasures([unread], catalog)).toStrictEqual([]);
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
        unit: MetricUnit.DURATION,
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
        unit: MetricUnit.DURATION,
      });
      expect(
        described.metrics
          .filter(({ unit }) => unit === MetricUnit.NONE)
          .map(({ slug }) => slug),
      ).toHaveLength(4);
      expect(
        described.metrics.find(({ slug }) => slug === "first-start")?.unit,
      ).toBe(MetricUnit.INSTANT);
      expect(
        described.metrics.find(({ slug }) => slug === "events")?.unit,
      ).toBe(MetricUnit.COUNT);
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

  describe(OPERATORS.add, () => {
    it("reads none for a none operand, the rest by arithmetic", () => {
      expect.hasAssertions();

      expect(OPERATORS.add(1, 2)).toBe(3);
      expect(OPERATORS.add(null, 2)).toBeNull();
      expect(OPERATORS.add(1, null)).toBeNull();
      expect(OPERATORS.subtract(3, 2)).toBe(1);
      expect(OPERATORS.subtract(null, 2)).toBeNull();
      expect(OPERATORS.subtract(3, null)).toBeNull();
      expect(OPERATORS.multiply(3, 2)).toBe(6);
      expect(OPERATORS.multiply(null, 2)).toBeNull();
      expect(OPERATORS.multiply(3, null)).toBeNull();
    });

    it("divides to none by none or zero, and takes the percent the same way", () => {
      expect.hasAssertions();

      expect(OPERATORS.divide(6, 3)).toBe(2);
      expect(OPERATORS.divide(null, 3)).toBeNull();
      expect(OPERATORS.divide(6, null)).toBeNull();
      expect(OPERATORS.divide(6, 0)).toBeNull();
      expect(OPERATORS.percent(1, 4)).toBe(25);
      expect(OPERATORS.percent(null, 4)).toBeNull();
      expect(OPERATORS.percent(1, null)).toBeNull();
      expect(OPERATORS.percent(1, 0)).toBeNull();
    });

    it("keeps the other operand of a greatest, a least and a coalesce", () => {
      expect.hasAssertions();

      expect(OPERATORS.greatest(1, 2)).toBe(2);
      expect(OPERATORS.greatest(null, 2)).toBe(2);
      expect(OPERATORS.greatest(1, null)).toBe(1);
      expect(OPERATORS.greatest(null, null)).toBeNull();
      expect(OPERATORS.least(1, 2)).toBe(1);
      expect(OPERATORS.least(null, 2)).toBe(2);
      expect(OPERATORS.least(1, null)).toBe(1);
      expect(OPERATORS.coalesce(null, 2)).toBe(2);
      expect(OPERATORS.coalesce(1, 2)).toBe(1);
    });
  });

  describe("deriveAdditive", () => {
    it("is true for one summed measure, directly or through a metric", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();

      expect(
        service.deriveAdditive({ kind: "metric", slug: "events" }, catalog),
      ).toBe(true);
      expect(
        service.deriveAdditive(
          { kind: "metric", slug: "median-duration" },
          catalog,
        ),
      ).toBe(false);
      expect(
        service.deriveAdditive(
          { kind: "metric", slug: "no-such-metric" },
          catalog,
        ),
      ).toBe(false);
      expect(
        service.deriveAdditive(
          { kind: "measure", slug: "no-such-measure" },
          catalog,
        ),
      ).toBe(false);
      expect(
        service.deriveAdditive(
          { kind: "operator", operands: [], operator: "add" },
          catalog,
        ),
      ).toBe(false);
    });
  });

  describe("deriveEmptyValue", () => {
    it("works the empty value of each aggregate through the operators", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();
      const empty = (slug: string): null | number =>
        service.deriveEmptyValue({ kind: "metric", slug }, catalog);

      expect(empty("events")).toBe(0);
      expect(empty("average-duration")).toBeNull();
      expect(empty("covered-percent")).toBe(0);
      expect(empty("first-start")).toBeNull();
    });
  });

  describe("evaluate", () => {
    it("reads none for a measure or metric the catalog lacks", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();

      expect(
        service.evaluate(
          { kind: "measure", slug: "nothing" },
          catalog,
          () => 1,
        ),
      ).toBeNull();
      expect(
        service.evaluate({ kind: "metric", slug: "nothing" }, catalog, () => 1),
      ).toBeNull();
      expect(
        service.evaluate({ kind: "metric", slug: "events" }, catalog, () => 7),
      ).toBe(7);
    });

    it("takes a missing operand as none", () => {
      expect.hasAssertions();

      expect(
        service.evaluate(
          { kind: "operator", operands: [], operator: "add" },
          createSeedCatalog(),
          () => 1,
        ),
      ).toBeNull();
    });
  });

  describe("the measure registry", () => {
    it("holds an entry for each of the 18 measures, each valid", () => {
      expect.hasAssertions();

      const entries = Object.entries(MEASURE_REGISTRY);

      expect(entries).toHaveLength(18);
      expect(
        entries
          .filter(([, spec]) => spec.aggregate === "progressive-percentile")
          .map(([, spec]) => spec.argument),
      ).toStrictEqual([0.5]);
    });

    it("lists each metric of the order once, and no other", () => {
      expect.hasAssertions();

      expect(METRIC_ORDER).toStrictEqual(SEEDED_METRIC_SLUGS);
    });
  });
});
