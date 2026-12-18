import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { CalendarEvent, CalendarEventFact } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../../../testing/metrics/metric-catalog";
import { MeasuresService } from "../measures/measures.service";

import { FactsService } from "./facts.service";

import type { EventFilterGroup } from "../../../filtering/filtering.types";
import type {
  CatalogMetric,
  ExpressionNode,
  MetricCatalog,
} from "../measures/measures.types";
import type { Provider } from "@nestjs/common";

/** A query builder that answers every call with itself, but a statement's text and rows. */
function chain(rows: unknown[]): Record<string, unknown> {
  const builder: Record<string, unknown> = new Proxy(
    {},
    {
      get: (_target, name) => {
        if (name === "getQuery") {
          return () => "select 1";
        }

        if (name === "getRawMany") {
          return vi.fn<() => Promise<unknown[]>>().mockResolvedValue(rows);
        }

        if (name === "getRawOne") {
          return vi.fn<() => Promise<unknown>>().mockResolvedValue(rows[0]);
        }

        return () => builder;
      },
    },
  );

  return builder;
}

/** The seed catalog with the stored measures given their SQL. */
function storedCatalog(): MetricCatalog {
  const catalog = createSeedCatalog();

  for (const slug of ["events", "duration", "first-start"]) {
    const measure = catalog.measures.get(slug);

    if (measure !== undefined) {
      measure.stored = {
        aggregate: slug === "first-start" ? "min" : "sum",
        expression: "1",
        predicate: slug === "duration" ? "true" : null,
      };
    }
  }

  return catalog;
}

const measuresService = createMeasuresService();

/** The only date rule of an and filter. */
const DATE_RULE: EventFilterGroup = {
  combinator: "and",
  groups: [],
  rules: [
    { negated: false, operator: "between", path: ["date"], values: ["a", "b"] },
  ],
};

/** A service over query builders that answer with the rows. */
async function build(rows: unknown[]): Promise<FactsService> {
  const { instance } = await buildTestingModule(FactsService, {
    providers: repositories(rows),
  });

  return instance;
}

/** The repositories, whose query builders answer with the rows. */
function repositories(rows: unknown[]): Provider[] {
  return [
    { provide: MeasuresService, useValue: measuresService },
    {
      provide: getRepositoryToken(CalendarEvent),
      useValue: {
        createQueryBuilder: vi.fn<() => unknown>(() => chain(rows)),
        manager: {
          createQueryBuilder: vi.fn<() => unknown>(() => chain(rows)),
        },
      },
    },
    {
      provide: getRepositoryToken(CalendarEventFact),
      useValue: {
        createQueryBuilder: vi.fn<() => unknown>(() => chain(rows)),
      },
    },
  ];
}

describe(FactsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(FactsService, {
      providers: repositories([]),
    });

    expect(instance).toBeInstanceOf(FactsService);
  });

  it("answers a query whose measures are all stored", async () => {
    expect.hasAssertions();

    const service = await build([]);
    const catalog = storedCatalog();
    const metrics = measuresService.resolveMetrics(catalog, [
      "events",
      "duration",
    ]);

    expect(service.canMeasure({ catalog, metrics })).toBe(true);
  });

  it("does not answer a query reading a measure that is not stored", async () => {
    expect.hasAssertions();

    const service = await build([]);
    const catalog = storedCatalog();
    const metrics = measuresService.resolveMetrics(catalog, ["unique-names"]);

    expect(service.canMeasure({ catalog, metrics })).toBe(false);
  });

  it("does not answer when the events measure is not stored", async () => {
    expect.hasAssertions();

    const service = await build([]);
    const catalog = createSeedCatalog();
    const metrics = measuresService.resolveMetrics(catalog, ["events"]);

    expect(service.canMeasure({ catalog, metrics })).toBe(false);
  });

  it.each([
    [DATE_RULE, [], null],
    [DATE_RULE, [{ field: "month", tags: [] }], "month"],
    [DATE_RULE, [{ field: "month", tags: ["month_2026_03"] }], undefined],
    [DATE_RULE, [{ field: "tag:x", tags: [] }], undefined],
    [DATE_RULE, [{ field: "during_month", tags: [] }], undefined],
    [
      DATE_RULE,
      [
        { field: "month", tags: [] },
        { field: "day", tags: [] },
      ],
      undefined,
    ],
    [null, [], undefined],
    [{ ...DATE_RULE, combinator: "or" }, [], undefined],
    [
      { ...DATE_RULE, rules: [...DATE_RULE.rules, ...DATE_RULE.rules] },
      [],
      undefined,
    ],
    [{ ...DATE_RULE, groups: [DATE_RULE] }, [], undefined],
    [
      {
        ...DATE_RULE,
        rules: [
          {
            negated: true,
            operator: "between",
            path: ["date"],
            values: ["a", "b"],
          },
        ],
      },
      [],
      undefined,
    ],
    [
      {
        ...DATE_RULE,
        rules: [
          {
            negated: false,
            operator: "not_between",
            path: ["date"],
            values: ["a", "b"],
          },
        ],
      },
      [],
      undefined,
    ],
    [
      {
        ...DATE_RULE,
        rules: [
          {
            negated: false,
            operator: "has_any_of",
            path: [],
            values: ["month_2026_03"],
          },
        ],
      },
      [],
      undefined,
    ],
    [
      {
        ...DATE_RULE,
        rules: [
          {
            negated: false,
            operator: "has_any_of",
            path: [],
            values: ["end_month_2026_03"],
          },
        ],
      },
      [],
      undefined,
    ],
    [
      {
        ...DATE_RULE,
        rules: [
          {
            negated: false,
            operator: "has_any_of",
            path: [],
            values: ["month_2026_03", "month_2026_05"],
          },
        ],
      },
      [],
      undefined,
    ],
    [
      {
        ...DATE_RULE,
        rules: [
          {
            negated: false,
            operator: "has_all_of",
            path: [],
            values: ["month_2026_03", "body_planet_mars"],
          },
        ],
      },
      [],
      undefined,
    ],
    [
      {
        ...DATE_RULE,
        rules: [
          {
            negated: false,
            operator: "has_any_of",
            path: [],
            values: ["during_month_2026_03"],
          },
        ],
      },
      [],
      undefined,
    ],
  ] as const)(
    "reads the field of grouping %#",
    async (filter, grouping, expected) => {
      expect.hasAssertions();

      const service = await build([]);

      expect(
        service.readField(filter as EventFilterGroup | null, grouping as never),
      ).toBe(expected);
    },
  );

  it("measures the whole set in one statement", async () => {
    expect.hasAssertions();

    const service = await build([{ v0: "3", v1: null }]);
    const catalog = storedCatalog();
    const metrics = measuresService.resolveMetrics(catalog, [
      "events",
      "first-start",
    ]);

    await expect(
      service.measure({ catalog, dates: ["a", "b"], field: null, metrics }),
    ).resolves.toStrictEqual({ groups: [], total: [3, null] });
  });

  it("measures a field when the catalog lacks the events measure", async () => {
    expect.hasAssertions();

    const service = await build([{ key: "2026-03", v0: 2 }]);
    const stored = storedCatalog();
    const catalog = {
      measures: new Map(
        [...stored.measures].filter(([slug]) => slug !== "events"),
      ),
      metrics: stored.metrics,
    };
    const metrics = measuresService.resolveMetrics(stored, ["duration"]);

    await expect(
      service.measure({ catalog, dates: ["a", "b"], field: "month", metrics }),
    ).resolves.toMatchObject({ groups: [{ key: "2026-03" }] });
  });

  it("measures each group of a field and the whole set", async () => {
    expect.hasAssertions();

    const service = await build([{ key: "2026-03", v0: 2, v1: 60 }]);
    const catalog = storedCatalog();
    const metrics = measuresService.resolveMetrics(catalog, [
      "events",
      "duration",
    ]);
    const measured = await service.measure({
      catalog,
      dates: ["a", "b"],
      field: "month",
      metrics,
    });

    expect(measured.groups).toStrictEqual([
      { key: "2026-03", values: [2, 60] },
    ]);
    expect(measured.total).toStrictEqual([2, 60]);
  });

  it("composes operators, metrics and measures into each metric's SQL", async () => {
    expect.hasAssertions();

    const service = await build([{ v0: 1 }]);
    const catalog = storedCatalog();
    const events = measuresService.resolveMetrics(catalog, ["events"]);
    const tree: ExpressionNode = {
      kind: "operator",
      operands: [
        { kind: "metric", slug: "events" },
        { kind: "measure", slug: "first-start" },
        { kind: "metric", slug: "no-such-metric" },
        { kind: "measure", slug: "no-such-measure" },
      ],
      operator: "add",
    };
    const metrics: CatalogMetric[] = events.map((metric) => ({
      ...metric,
      expression: tree,
    }));

    await expect(
      service.measure({ catalog, dates: ["a", "b"], field: null, metrics }),
    ).resolves.toStrictEqual({ groups: [], total: [1] });
  });

  it("measures a measure the catalog does not store over the events that reach into the range", async () => {
    expect.hasAssertions();

    const service = await build([{ v0: 1 }]);
    const catalog = storedCatalog();
    const metrics = measuresService.resolveMetrics(catalog, ["unique-names"]);

    await expect(
      service.measure({ catalog, dates: ["a", "b"], field: null, metrics }),
    ).resolves.toStrictEqual({ groups: [], total: [1] });
  });

  it("groups without a presence measure when the catalog stores none", async () => {
    expect.hasAssertions();

    const service = await build([{ key: "2026", v0: 1 }]);
    const catalog = createSeedCatalog();
    const metrics = measuresService.resolveMetrics(catalog, ["duration"]);

    await expect(
      service.measure({ catalog, dates: ["a", "b"], field: "year", metrics }),
    ).resolves.toMatchObject({ groups: [{ key: "2026", values: [1] }] });
  });
});
