import { BadRequestException } from "@nestjs/common";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../testing/event-record";
import {
  createSeedCatalog,
  createSeedRows,
  createSeedTrees,
  SEEDED_METRIC_SLUGS,
} from "../../../../../testing/metrics/metric-catalog";
import { createTagIndex } from "../../../../../testing/tags/tag-index";

import {
  MEASURE_REGISTRY,
  METRIC_ORDER,
  OPERATORS,
} from "./measures.constants";
import { MeasuresService } from "./measures.service";
import { CatalogBuilderService } from "./modules/catalog-builder/catalog-builder.service";
import { MetricUnit } from "./modules/catalog-builder/metric-unit.entities";

import type { EventRecord } from "../../../events/events.types";
import type {
  AggregateContext,
  AggregateKind,
  CatalogMeasure,
} from "./measures.types";

const findMeasures = vi.fn<(options: unknown) => Promise<unknown[]>>();
const findMetrics = vi.fn<(options: unknown) => Promise<unknown[]>>();
const findTrees = vi.fn<() => Promise<unknown[]>>();
const HOUR = 3_600_000;
const START = Date.parse("2026-03-01T00:00:00Z");
const PLANET = "0199b1a0-0000-7000-8000-000000000002";
const MARS = "0199b1a0-0000-7000-8000-000000000001";

/** Answers each of the three reads with the seeded rows. */
function answerSeed(): void {
  const rows = createSeedRows();

  findMeasures.mockResolvedValue(rows.measures);
  findMetrics.mockResolvedValue(rows.metrics);
  findTrees.mockResolvedValue(createSeedTrees());
}

/** The context, the tag root and the span of the first six hours. */
async function contextOf(
  tagRoot: null | string = null,
): Promise<AggregateContext> {
  return {
    index: await createTagIndex([
      { children: [{ id: MARS, name: "Mars" }], id: PLANET, name: "Planet" },
    ]),
    isPeriod: false,
    span: { end: START + 6 * HOUR, start: START },
    tagRoot,
  };
}

/** A catalog measure of the kind, the rest left blank. */
function measureOf(
  kind: AggregateKind,
  fields: Partial<CatalogMeasure> = {},
): CatalogMeasure {
  return {
    aggregate: kind,
    argument: null,
    icon: "",
    id: kind,
    name: kind,
    note: "",
    progressiveOnly: false,
    read: null,
    slug: kind,
    stored: null,
    unit: "count",
    ...fields,
  };
}

/** The value, failing the test when there is none. */
function only<Value>(value: undefined | Value): Value {
  if (value === undefined) {
    throw new Error("The seeded rows lack a row the test needs");
  }

  return value;
}

/** An event lasting the hours from the start, tagged by the path if given. */
function span(
  id: string,
  from: number,
  hours: number,
  path?: string,
): EventRecord {
  return createEventRecord({
    directTagIds: [MARS],
    durationMinutes: hours * 60,
    end: new Date(START + (from + hours) * HOUR),
    id,
    start: new Date(START + from * HOUR),
    tags:
      path === undefined
        ? []
        : [{ depth: 1, id, name: id, names: [id], path, slug: id }],
  });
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
    expect(described.measures).toHaveLength(19);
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
        "closed-progressive-events",
        "duration",
      ]);
      expect(slugs(["covered-percent"])).toStrictEqual([
        "covered-clipped-duration",
        "period-length",
      ]);
      expect(slugs(["events", "average-duration", "duration"])).toStrictEqual([
        "closed-progressive-events",
        "duration",
        "events",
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

      expect(described.measures).toHaveLength(19);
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
        measures: ["closed-progressive-events", "duration"],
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

  describe("aggregate", () => {
    it("sums, counts and spans what each event reads", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const events = [span("a", 0, 2), span("b", 1, 2), span("c", 5, 3)];
      const read = measureOf("sum", { read: (event) => event.durationMinutes });

      expect(service.aggregate(read, events, context)).toBe(420);
      expect(
        service.aggregate(
          measureOf("count-distinct", { read: (event) => event.startLocalDay }),
          events,
          context,
        ),
      ).toBe(1);
      expect(
        service.aggregate(measureOf("distinct-names"), events, context),
      ).toBe(3);
      expect(service.aggregate(measureOf("period"), events, context)).toBe(360);
      expect(service.aggregate(measureOf("union"), events, context)).toBe(360);
    });

    it("finds the first and the last of what events read, none for no events", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const events = [span("a", 1, 1), span("b", 3, 1)];
      const read = (event: EventRecord): number => event.start?.getTime() ?? 0;

      expect(
        service.aggregate(measureOf("minimum", { read }), events, context),
      ).toBe(START + HOUR);
      expect(
        service.aggregate(measureOf("maximum", { read }), events, context),
      ).toBe(START + 3 * HOUR);
      expect(
        service.aggregate(measureOf("minimum", { read }), [], context),
      ).toBeNull();
      expect(
        service.aggregate(measureOf("maximum", { read }), [], context),
      ).toBeNull();
    });

    it("leaves an open span out of every length, date and day it lacks", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const open = {
        ...span("open", 0, 1),
        durationMinutes: null,
        start: null,
        startLocalDay: "-infinity",
      };
      const measure = (slug: string, events: EventRecord[]): null | number => {
        const spec = MEASURE_REGISTRY[slug];

        return service.aggregate(
          measureOf(spec?.aggregate ?? "sum", {
            argument: spec?.argument ?? null,
            read: spec?.read ?? null,
            slug,
          }),
          events,
          context,
        );
      };
      const both = [open, span("closed", 2, 3)];

      expect(measure("events", both)).toBe(2);
      expect(measure("progressive-events", both)).toBe(2);
      expect(measure("closed-progressive-events", both)).toBe(1);
      expect(measure("perfective-events", both)).toBe(0);
      expect(measure("days-with-events", both)).toBe(1);
      expect(measure("days-with-events", [open])).toBe(0);
      expect(measure("duration", both)).toBe(180);
      expect(measure("covered-duration", both)).toBe(180);
      expect(measure("shortest-progressive-duration", both)).toBe(180);
      expect(measure("first-start", both)).toBe(START + 2 * HOUR);
      expect(measure("first-start", [open])).toBeNull();
      expect(measure("clipped-duration", [open])).toBe(60);
    });

    it("finds the minimum and maximum over 150,000 events without blowing the call stack", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const count = 150_000;
      const events = Array.from({ length: count }, (_, index) =>
        createEventRecord({
          id: `event-${String(index)}`,
          start: new Date(START + ((index + 7) % count)),
        }),
      );
      const read = (event: EventRecord): number => event.start?.getTime() ?? 0;

      expect(
        service.aggregate(
          measureOf("minimum", { read, slug: "first-start" }),
          events,
          context,
        ),
      ).toBe(START);
      expect(
        service.aggregate(
          measureOf("maximum", { read, slug: "last-start" }),
          events,
          context,
        ),
      ).toBe(START + count - 1);
    });

    it("refuses a measure of a kind that reads a value but has no reader", async () => {
      expect.hasAssertions();

      const context = await contextOf();

      expect(() =>
        service.aggregate(measureOf("sum"), [span("a", 0, 1)], context),
      ).toThrow(/reads no value/u);
    });

    it("counts the direct tags, those beneath the root when it is given", async () => {
      expect.hasAssertions();

      const events = [span("a", 0, 1), span("b", 1, 1)];

      expect(
        service.aggregate(
          measureOf("distinct-tags"),
          events,
          await contextOf(),
        ),
      ).toBe(1);
      expect(
        service.aggregate(
          measureOf("distinct-tags"),
          events,
          await contextOf(PLANET),
        ),
      ).toBe(1);
      expect(
        service.aggregate(
          measureOf("distinct-tags"),
          events,
          await contextOf("0199b1a0-0000-7000-8000-0000000000ff"),
        ),
      ).toBe(0);
    });

    it("clips the events to the span, the covered time counting overlaps once", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const events = [span("a", -2, 4), span("b", 1, 3), span("c", 5, 4)];

      expect(service.aggregate(measureOf("clipped-sum"), events, context)).toBe(
        (2 + 3 + 1) * 60,
      );
      expect(
        service.aggregate(measureOf("clipped-union"), events, context),
      ).toBe((4 + 1) * 60);
      expect(
        service.aggregate(
          measureOf("clipped-sum"),
          [span("z", 10, 1)],
          context,
        ),
      ).toBe(0);
    });

    it("clips only the duration and covered duration inside a During period", async () => {
      expect.hasAssertions();

      const context = { ...(await contextOf()), isPeriod: true };
      const events = [span("a", -2, 4), span("b", 1, 3)];
      const sum = measureOf("sum", {
        read: (event) => event.durationMinutes,
        slug: "duration",
      });
      const union = measureOf("union", { slug: "covered-duration" });
      const count = measureOf("sum", { read: () => 1, slug: "events" });

      expect(service.aggregate(sum, events, context)).toBe((2 + 3) * 60);
      expect(service.aggregate(union, events, context)).toBe(4 * 60);
      expect(service.aggregate(count, events, context)).toBe(2);
      expect(
        service.aggregate(sum, events, { ...context, isPeriod: false }),
      ).toBe((4 + 3) * 60);
    });

    it("reads the longest, shortest and median of the events that last", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const events = [
        span("a", 0, 1),
        span("b", 0, 3),
        span("c", 0, 2),
        span("d", 0, 0),
      ];

      expect(
        service.aggregate(measureOf("progressive-max"), events, context),
      ).toBe(180);
      expect(
        service.aggregate(measureOf("progressive-min"), events, context),
      ).toBe(60);
      expect(
        service.aggregate(
          measureOf("progressive-percentile", { argument: 0.5 }),
          events,
          context,
        ),
      ).toBe(120);
      expect(
        service.aggregate(
          measureOf("progressive-percentile", { argument: 0.25 }),
          events,
          context,
        ),
      ).toBe(90);
      expect(
        service.aggregate(measureOf("progressive-percentile"), events, context),
      ).toBe(120);
      expect(
        service.aggregate(
          measureOf("progressive-percentile"),
          [span("d", 0, 0)],
          context,
        ),
      ).toBeNull();
      expect(
        service.aggregate(measureOf("progressive-max"), [], context),
      ).toBeNull();
      expect(
        service.aggregate(measureOf("progressive-min"), [], context),
      ).toBeNull();
    });

    it("narrows a progressive-only measure to the events with the Progressive tag or one beneath it", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const events = [
        span("a", 0, 1, "temporality_progressive"),
        span("b", 1, 1, "temporality_progressive_hours"),
        span("c", 2, 1, "temporality_progressive-other"),
        span("d", 3, 1),
      ];

      expect(
        service.aggregate(
          measureOf("clipped-sum", { progressiveOnly: true }),
          events,
          context,
        ),
      ).toBe(120);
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
    it("holds an entry for each of the 19 measures, each valid", () => {
      expect.hasAssertions();

      const entries = Object.entries(MEASURE_REGISTRY);

      expect(entries).toHaveLength(19);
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
