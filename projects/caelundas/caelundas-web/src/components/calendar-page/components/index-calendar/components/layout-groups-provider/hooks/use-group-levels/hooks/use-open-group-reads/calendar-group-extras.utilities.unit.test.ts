import { describe, expect, it } from "vitest";

import {
  applyExtraAnswers,
  buildExtraCalls,
  parseGroupPath,
} from "./calendar-group-extras.utilities";

import type { CalendarEventsRead } from "../../../../../../../../../calendar-frame/events-api.types";

/** A wave with no level to count. */
const NO_COUNTS = { answers: [], calls: [], slots: [] };

describe("calendar group extras utilities", () => {
  describe(applyExtraAnswers, () => {
    it("gives each group its events on every day from the two reads", () => {
      expect.hasAssertions();

      const read = (
        pairs: [string, null | string, number][],
      ): CalendarEventsRead["groupPage"] => ({
        nodes: pairs.map(([key, period, value]) => ({
          key,
          label: key,
          period,
          values: [{ metric: "events", previous: null, value }],
        })),
        page: { count: 1, page: 1, size: 1000, total: pairs.length },
      });
      const periodCounts: { count: number; period: string }[] = [];

      applyExtraAnswers(
        {
          counted: [
            { groupPage: read([["alpha", "2026-03-02", 2]]) },
            { groupPage: read([["alpha", "2026-03-03", 2]]) },
          ] as CalendarEventsRead[],
          countSlots: [
            {
              periods: {
                byKey: new Map([["alpha", periodCounts]]),
                ends: [1],
                starts: [0],
                window: { by: "day", first: "2026-03-01", last: "2026-03-31" },
              },
              spans: { byKey: new Map(), reads: [] },
            },
          ],
        },
        [],
      );

      expect(periodCounts).toStrictEqual([
        { count: 2, period: "2026-03-02" },
        { count: 2, period: "2026-03-03" },
      ]);
    });
  });

  describe(parseGroupPath, () => {
    it("parses empty, single, Other, and nested group ids into open-group steps", () => {
      expect(parseGroupPath("")).toStrictEqual([]);
      expect(parseGroupPath("/0:body_mars")).toStrictEqual([
        { key: "body_mars" },
      ]);
      expect(parseGroupPath("/0:")).toStrictEqual([{ key: null }]);
      expect(
        parseGroupPath("/0:simple-aspect_conjunct/1:body_mars"),
      ).toStrictEqual([
        { key: "simple-aspect_conjunct" },
        { key: "body_mars" },
      ]);
      expect(parseGroupPath("/0:/1:")).toStrictEqual([
        { key: null },
        { key: null },
      ]);
    });
  });

  describe(buildExtraCalls, () => {
    it("queues no further call for a level that asks for no day or span counts", () => {
      const result = buildExtraCalls(
        {
          extras: { metrics: ["events"] },
          levels: [
            {
              nodes: [],
              page: { count: 1, page: 1, size: 100, total: 0 },
              parent: "",
            },
          ],
        },
        NO_COUNTS,
      );

      expect(result.calls).toStrictEqual([]);
      expect(result.countSlots).toHaveLength(1);
    });
  });
});
