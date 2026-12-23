import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createMeasuresService,
  createSeedCatalog,
  seedMetrics,
} from "../../../../../../../testing/metrics/metric-catalog";
import { TAGS_PROVIDERS } from "../../../../../../../testing/tags/tag-index";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";

import { CalendarEventsMeasureService } from "./calendar-events-measure.service";

import type { EventGroupLevel } from "../../../grouping/grouping.types";
import type { MeasureContext } from "../../calendar-events.types";
import type { Provider } from "@nestjs/common";

const PROVIDERS: Provider[] = [
  ...TAGS_PROVIDERS,
  { provide: MeasuresService, useValue: createMeasuresService() },
  GroupingPeriodsService,
];

const DAY = 86_400_000;

/** What a test measures: two seeded metrics, their columns in the rows. */
function context(fields: Partial<MeasureContext> = {}): MeasureContext {
  const catalog = createSeedCatalog();

  return {
    catalog,
    columns: [],
    isSpanned: false,
    metrics: seedMetrics(catalog, "events", "total-time-percent"),
    span: { end: DAY, start: 0 },
    spans: [],
    statementColumns: new Map(),
    tags: [],
    ...fields,
  };
}

/** The service under test. */
async function create(): Promise<CalendarEventsMeasureService> {
  const { instance } = await buildTestingModule(CalendarEventsMeasureService, {
    providers: [...PROVIDERS],
  });

  return instance;
}

/** One level with no picks. */
function level(field: string, ...tags: string[]): EventGroupLevel {
  return { field, tags };
}

describe(CalendarEventsMeasureService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CalendarEventsMeasureService,
      { providers: [...PROVIDERS] },
    );

    expect(instance).toBeInstanceOf(CalendarEventsMeasureService);
  });

  it("knows which levels measure their groups over their own periods", async () => {
    expect.hasAssertions();

    const service = await create();

    expect(service.isSpanned(level("during_month"))).toBe(true);
    expect(service.isSpanned(level("tag:*", "during-month"))).toBe(true);
    expect(service.isSpanned(level("tag:*", "during_day_2026_03_01"))).toBe(
      true,
    );
    expect(service.isSpanned(level("tag:*", "body_mars"))).toBe(false);
    expect(service.isSpanned(level("month", "during_month"))).toBe(false);
  });

  it("measures the whole set as one group, empty when no event matched", async () => {
    expect.hasAssertions();

    const service = await create();
    const { groups, whole } = service.measure(
      [],
      context({ columns: ["name"], tags: ["body"] }),
    );

    expect([...groups.keys()]).toStrictEqual([]);
    expect(whole).toMatchObject([
      { metric: "events", value: 0 },
      { metric: "total-time-percent", value: 0 },
    ]);
  });

  it("reads each group's values from its row, in its place on the page", async () => {
    expect.hasAssertions();

    const service = await create();
    const rows = [
      { c0: 3, k: "=b", n: 2, part: "group" },
      { c0: 1, k: "=a", n: 1, part: "group" },
      { k: "", part: "group" },
    ];
    const { groups } = service.measure(
      rows,
      context({
        metrics: [],
        statementColumns: new Map([["tag:body", "c0"]]),
        tags: ["body"],
      }),
    );

    expect([...groups]).toStrictEqual([
      ["a", [{ metric: "tag:body", previous: null, value: 1 }]],
      ["b", [{ metric: "tag:body", previous: null, value: 3 }]],
    ]);
  });

  it("measures a During group over its own period", async () => {
    expect.hasAssertions();

    const service = await create();
    const [metric] = seedMetrics(createSeedCatalog(), "covered-percent");

    if (metric === undefined) {
      throw new Error("Missing covered-percent metric");
    }

    const { groups, whole } = service.measure(
      [{ c0: 60, k: "=during_day_2026_03_01", part: "group" }],
      context({
        isSpanned: true,
        metrics: [metric],
        statementColumns: new Map([["period:covered-duration", "c0"]]),
      }),
    );

    expect(groups.get("during_day_2026_03_01")).toHaveLength(1);
    expect(whole).toHaveLength(1);
  });

  it("ends each group's values with its days, in day order", async () => {
    expect.hasAssertions();

    const service = await create();
    const { groups } = service.measure(
      [
        { events: 2, k: "=a", part: "group" },
        { day: "during_day_2026_03_10", k: "=a", n: 1, part: "day" },
        { day: "during_day_2026_03_02", k: "=a", n: 2, part: "day" },
      ],
      context({ metrics: [] }),
    );

    expect(groups.get("a")).toStrictEqual([
      { metric: "day:2026-03-02", previous: null, value: 2 },
      { metric: "day:2026-03-10", previous: null, value: 1 },
    ]);
  });

  it("answers each group's span counts in the order asked, before its days", async () => {
    expect.hasAssertions();

    const service = await create();
    const { groups, whole } = service.measure(
      [
        { c0: 2, c1: 1, events: 2, k: "=a", part: "group" },
        { day: "during_day_2026_03_02", k: "=a", n: 2, part: "day" },
      ],
      context({
        metrics: [],
        spans: [
          { first: "2026-03-08", last: "2026-03-14" },
          { first: "2026-03-01", last: "2026-03-01" },
        ],
        statementColumns: new Map([
          ["span:2026-03-01:2026-03-01", "c1"],
          ["span:2026-03-08:2026-03-14", "c0"],
        ]),
      }),
    );

    expect(groups.get("a")).toStrictEqual([
      { metric: "span:2026-03-08:2026-03-14", previous: null, value: 2 },
      { metric: "span:2026-03-01:2026-03-01", previous: null, value: 1 },
      { metric: "day:2026-03-02", previous: null, value: 2 },
    ]);
    expect(whole).toStrictEqual([]);
  });
});
