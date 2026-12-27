import { describe, expect, it } from "vitest";

import { toGroupPages } from "./use-group-levels.utilities";

describe("use-group-levels utilities", () => {
  describe(toGroupPages, () => {
    it("skips null group pages and appends trailing compare-only groups", () => {
      const pages = toGroupPages(
        [
          { eventPage: null, groupPage: null, timezone: "UTC", values: [] },
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "alpha",
                  label: "Alpha",
                  values: [{ metric: "events", previous: null, value: 1 }],
                },
              ],
              page: { count: 1, page: 1, size: 100, total: 1 },
            },
            timezone: "UTC",
            values: [],
          },
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "zeta",
                  label: "Zeta",
                  values: [{ metric: "events", previous: null, value: 2 }],
                },
                {
                  key: null,
                  label: "Other",
                  values: [],
                },
              ],
              page: { count: 1, page: 1, size: 100, total: 2 },
            },
            timezone: "UTC",
            values: [],
          },
        ],
        [
          { currentIndex: 0, parent: "" },
          { currentIndex: 1, parent: "", previousIndex: 2 },
        ],
        {
          days: ["2026-03-01", "2026-03-31"],
          extras: { compareToPrevious: true, metrics: ["events"] },
          grouping: { levels: ["body"] },
        },
      );

      expect(pages).toHaveLength(1);
      expect(pages[0]?.nodes.map((item) => item.key)).toStrictEqual([
        "alpha",
        "zeta",
        null,
      ]);
      expect(pages[0]?.nodes[0]?.values).toStrictEqual([
        { metric: "events", previous: 0, value: 1 },
      ]);
    });

    it("gives a group children while a level is left beneath it", () => {
      const pages = toGroupPages(
        [
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "aspect",
                  label: "Aspect",
                  values: [{ metric: "events", previous: null, value: 2 }],
                },
                {
                  key: "body-mars",
                  label: "Mars",
                  values: [{ metric: "events", previous: null, value: 1 }],
                },
                {
                  key: null,
                  label: "Other",
                  values: [{ metric: "events", previous: null, value: 1 }],
                },
              ],
              page: { count: 1, page: 1, size: 100, total: 3 },
            },
            timezone: "UTC",
            values: [],
          },
        ],
        [{ currentIndex: 0, parent: "" }],
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: { levels: ["aspect", "body"] },
        },
      );

      expect(
        pages[0]?.nodes.map((item) => [item.key, item.hasChildren]),
      ).toStrictEqual([
        ["aspect", true],
        ["body-mars", true],
        [null, true],
      ]);
    });

    it("defaults every zeroIfEmpty metric to 0 on empty compare sides while keeping non-zeroIfEmpty metrics null", () => {
      const pages = toGroupPages(
        [
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "alpha",
                  label: "Alpha",
                  values: [
                    { metric: "events", previous: null, value: 2 },
                    { metric: "duration", previous: null, value: 90 },
                    { metric: "unique-names", previous: null, value: 2 },
                    { metric: "average-duration", previous: null, value: 45 },
                    { metric: "first-start", previous: null, value: 1000 },
                  ],
                },
              ],
              page: { count: 1, page: 1, size: 100, total: 1 },
            },
            timezone: "UTC",
            values: [],
          },
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "beta",
                  label: "Beta",
                  values: [
                    { metric: "events", previous: null, value: 3 },
                    { metric: "duration", previous: null, value: 120 },
                    { metric: "unique-names", previous: null, value: 1 },
                    { metric: "average-duration", previous: null, value: 40 },
                    { metric: "first-start", previous: null, value: 2000 },
                  ],
                },
              ],
              page: { count: 1, page: 1, size: 100, total: 1 },
            },
            timezone: "UTC",
            values: [],
          },
        ],
        [{ currentIndex: 0, parent: "", previousIndex: 1 }],
        {
          days: ["2026-03-01", "2026-03-31"],
          extras: {
            compareToPrevious: true,
            metrics: [
              "events",
              "duration",
              "unique-names",
              "average-duration",
              "first-start",
            ],
            zeroIfEmpty: ["events", "duration", "unique-names"],
          },
          grouping: { levels: ["body"] },
        },
      );

      expect(pages[0]?.nodes[0]?.values).toStrictEqual([
        { metric: "events", previous: 0, value: 2 },
        { metric: "duration", previous: 0, value: 90 },
        { metric: "unique-names", previous: 0, value: 2 },
        { metric: "average-duration", previous: null, value: 45 },
        { metric: "first-start", previous: null, value: 1000 },
      ]);
      expect(pages[0]?.nodes[1]?.values).toStrictEqual([
        { metric: "events", previous: 3, value: 0 },
        { metric: "duration", previous: 120, value: 0 },
        { metric: "unique-names", previous: 1, value: 0 },
        { metric: "average-duration", previous: 40, value: null },
        { metric: "first-start", previous: 2000, value: null },
      ]);
    });
  });
});
