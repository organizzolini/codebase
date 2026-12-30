import { describe, expect, it } from "vitest";

import { toGroupPage } from "./use-group-levels.utilities";

import type {
  CalendarEventsRead,
  CalendarGroupRead,
} from "../../../../../../../calendar-frame/events-api.types";

const DAYS = ["2026-03-01", "2026-03-31"] as const;

/** One read's grouped answer, each group by its key and its metrics' values. */
function toAnswer(
  groups: readonly (readonly [null | string, Record<string, number>])[],
): CalendarEventsRead {
  const nodes = groups.map(([key, values]): CalendarGroupRead => ({
    key,
    label: key ?? "Other",
    values: Object.entries(values).map(([metric, value]) => ({
      metric,
      previous: null,
      value,
    })),
  }));

  return {
    eventPage: null,
    groupPage: {
      nodes,
      page: { count: 1, page: 1, size: 100, total: nodes.length },
    },
    timezone: "UTC",
    values: [],
  };
}

describe("use-group-levels utilities", () => {
  describe(toGroupPage, () => {
    it("adds the groups only the previous period had, in their order", () => {
      const page = toGroupPage(
        {
          current: toAnswer([["alpha", { events: 1 }]]),
          previous: toAnswer([
            ["zeta", { events: 2 }],
            [null, {}],
          ]),
        },
        "",
        {
          days: DAYS,
          extras: { compareToPrevious: true, metrics: ["events"] },
          grouping: { levels: ["body"] },
        },
      );

      expect(page.nodes.map((item) => item.key)).toStrictEqual([
        "alpha",
        "zeta",
        null,
      ]);
      expect(page.page.total).toBe(3);
      expect(page.nodes[0]?.values).toStrictEqual([
        { metric: "events", previous: 0, value: 1 },
      ]);
    });

    it("gives a group children while a level is left beneath it", () => {
      const page = toGroupPage(
        {
          current: toAnswer([
            ["aspect", { events: 2 }],
            [null, { events: 1 }],
          ]),
          previous: undefined,
        },
        "",
        { days: DAYS, grouping: { levels: ["aspect", "body"] } },
      );

      expect(
        page.nodes.map((item) => [item.id, item.count, item.hasChildren]),
      ).toStrictEqual([
        ["/0:aspect", 2, true],
        ["/0:", 1, true],
      ]);
    });

    it("defaults every zeroIfEmpty metric to 0 on empty compare sides while keeping non-zeroIfEmpty metrics null", () => {
      const page = toGroupPage(
        {
          current: toAnswer([["alpha", { "average-duration": 45, events: 2 }]]),
          previous: toAnswer([["beta", { "average-duration": 40, events: 3 }]]),
        },
        "",
        {
          days: DAYS,
          extras: {
            compareToPrevious: true,
            metrics: ["events", "average-duration"],
            zeroIfEmpty: ["events"],
          },
          grouping: { levels: ["body"] },
        },
      );

      expect(page.nodes[0]?.values).toStrictEqual([
        { metric: "events", previous: 0, value: 2 },
        { metric: "average-duration", previous: null, value: 45 },
      ]);
      expect(page.nodes[1]?.values).toStrictEqual([
        { metric: "events", previous: 3, value: 0 },
        { metric: "average-duration", previous: 40, value: null },
      ]);
    });

    it("fails on an answer that holds no groups", () => {
      const current = { ...toAnswer([]), groupPage: null };

      expect(() =>
        toGroupPage({ current, previous: undefined }, "", { days: DAYS }),
      ).toThrow("Missing groupPage in calendarEvents response.");
    });
  });
});
