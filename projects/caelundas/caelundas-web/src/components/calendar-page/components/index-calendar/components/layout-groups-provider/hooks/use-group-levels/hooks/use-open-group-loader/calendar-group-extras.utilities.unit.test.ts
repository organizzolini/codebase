import { describe, expect, it, vi } from "vitest";

import { settle } from "../../../../calendar-group-reads.utilities";

import {
  applyExtraAnswers,
  buildExtraCalls,
  parseGroupPath,
} from "./calendar-group-extras.utilities";

import type {
  GroupNodeRead,
  GroupPageRead,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { Mock } from "vitest";

describe("calendar group extras utilities", () => {
  describe(parseGroupPath, () => {
    it("parses empty, single, Other, and nested group ids into open-group steps", () => {
      expect(parseGroupPath("")).toStrictEqual([]);
      expect(parseGroupPath("/0:body_planet_mars")).toStrictEqual([
        { key: "body_planet_mars" },
      ]);
      expect(parseGroupPath("/0:")).toStrictEqual([{ key: null }]);
      expect(
        parseGroupPath("/0:aspect_simple/1:body_planet_mars"),
      ).toStrictEqual([{ key: "aspect_simple" }, { key: "body_planet_mars" }]);
      expect(parseGroupPath("/0:/1:")).toStrictEqual([
        { key: null },
        { key: null },
      ]);
    });
  });

  describe(buildExtraCalls, () => {
    const levels: GroupPageRead[] = [
      {
        nodes: [
          {
            count: 2,
            events: null,
            hasChildren: false,
            id: "/0:aspect",
            key: "aspect",
            label: "Aspect",
            level: 0,
          },
          {
            count: 1,
            events: null,
            hasChildren: false,
            id: "/0:body_planet_mars",
            key: "body_planet_mars",
            label: "Mars",
            level: 0,
          },
          {
            count: 1,
            events: null,
            hasChildren: false,
            id: "/0:hidden_non_groupable",
            key: "hidden_non_groupable",
            label: "Hidden",
            level: 0,
          },
        ],
        page: { count: 1, limit: 100, page: 1, total: 3 },
        parent: "",
      },
    ];

    it("queues zero preview calls when extras.previews is omitted (Totals)", () => {
      const result = buildExtraCalls(
        { current: { grouping: [["aspect"]] }, previous: undefined },
        levels,
        { metrics: ["events"] },
      );

      expect(result.calls).toStrictEqual([]);
      expect(result.previewSlots).toStrictEqual([]);
    });

    it("queues preview calls only for keys listed in extras.previews, skipping leaf and non-groupable tags", () => {
      const result = buildExtraCalls(
        { current: { grouping: [["aspect"]] }, previous: undefined },
        levels,
        { metrics: ["events"], previews: ["aspect"] },
      );

      expect(result.calls).toHaveLength(1);
      expect(result.calls[0]?.grouping).toStrictEqual([["aspect"]]);
      expect(result.previewSlots.map((slot) => slot.node.key)).toStrictEqual([
        "aspect",
      ]);
    });

    it("applies day counts ignoring non-day keys and preview values with partial previous metrics", () => {
      const dayNode: GroupNodeRead = {
        count: 1,
        events: null,
        hasChildren: false,
        id: "/0:body",
        key: "body",
        label: "Body",
        level: 0,
      };
      const previewNode: GroupNodeRead = {
        count: 2,
        events: null,
        hasChildren: false,
        id: "/0:aspect",
        key: "aspect",
        label: "Aspect",
        level: 0,
      };

      applyExtraAnswers(
        {
          dayTargets: [dayNode],
          previewSlots: [
            { currentIndex: 1, node: previewNode, previousIndex: 2 },
          ],
        },
        [
          {
            eventPage: null,
            groupPage: {
              nodes: [
                { key: null, label: "Other", values: [] },
                {
                  key: "during_day_2026_03_04",
                  label: "Mar 4",
                  values: [
                    { metric: "duration", previous: null, value: 10 },
                    { metric: "events", previous: null, value: null },
                  ],
                },
                {
                  key: "during_day_2026_03_05",
                  label: "Mar 5",
                  values: [{ metric: "duration", previous: null, value: 5 }],
                },
              ],
              page: { count: 1, limit: 100, page: 1, total: 3 },
            },
            timezone: "UTC",
            values: [],
          },
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "aspect_simple",
                  label: "Simple",
                  values: [{ metric: "events", previous: null, value: 2 }],
                },
              ],
              page: { count: 1, limit: 100, page: 1, total: 1 },
            },
            timezone: "UTC",
            values: [],
          },
          {
            eventPage: null,
            groupPage: null,
            timezone: "UTC",
            values: [],
          },
        ],
        { metrics: ["events", "duration"] },
      );

      expect(dayNode.dayCounts).toStrictEqual([
        { count: 0, day: "2026-03-04" },
        { count: 0, day: "2026-03-05" },
      ]);
      expect(previewNode.previews?.[0]?.values).toStrictEqual([
        { metric: "events", previous: 0, value: 2 },
        { metric: "duration", previous: null, value: null },
      ]);

      const missingDayNode: GroupNodeRead = { ...dayNode };

      applyExtraAnswers(
        { dayTargets: [missingDayNode], previewSlots: [] },
        [],
        undefined,
      );

      expect(missingDayNode.dayCounts).toStrictEqual([]);
    });

    it("defaults zeroIfEmpty preview metrics to 0 on empty compare sides and emits compare-only child previews in key order", () => {
      const previewNode: GroupNodeRead = {
        count: 2,
        events: null,
        hasChildren: false,
        id: "/0:aspect",
        key: "aspect",
        label: "Aspect",
        level: 0,
      };

      applyExtraAnswers(
        {
          dayTargets: [],
          previewSlots: [
            { currentIndex: 0, node: previewNode, previousIndex: 1 },
          ],
        },
        [
          {
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  key: "aspect_simple",
                  label: "Simple",
                  values: [
                    { metric: "events", previous: null, value: 2 },
                    { metric: "duration", previous: null, value: 60 },
                    { metric: "average-duration", previous: null, value: 30 },
                  ],
                },
              ],
              page: { count: 1, limit: 100, page: 1, total: 1 },
            },
            timezone: "UTC",
            values: [],
          },
          {
            eventPage: null,
            groupPage: {
              nodes: [
                { key: null, label: "Other", values: [] },
                { key: "aspect", label: "Aspect", values: [] },
                {
                  key: "aspect_simple",
                  label: "Simple",
                  values: [
                    { metric: "events", previous: null, value: 1 },
                    { metric: "duration", previous: null, value: 20 },
                  ],
                },
                {
                  key: "aspect_compound",
                  label: "Compound",
                  values: [
                    { metric: "events", previous: null, value: 3 },
                    { metric: "duration", previous: null, value: 90 },
                    { metric: "average-duration", previous: null, value: 30 },
                  ],
                },
                {
                  key: "aspect_zeta",
                  label: "Zeta",
                  values: [{ metric: "events", previous: null, value: 1 }],
                },
              ],
              page: { count: 1, limit: 100, page: 1, total: 5 },
            },
            timezone: "UTC",
            values: [],
          },
        ],
        {
          metrics: ["events", "duration", "average-duration"],
          zeroIfEmpty: ["events", "duration"],
        },
      );

      expect(
        previewNode.previews?.map((item) => [item.key, item.values]),
      ).toStrictEqual([
        [
          "aspect_compound",
          [
            { metric: "events", previous: 3, value: 0 },
            { metric: "duration", previous: 90, value: 0 },
            { metric: "average-duration", previous: 30, value: null },
          ],
        ],
        [
          "aspect_simple",
          [
            { metric: "events", previous: 1, value: 2 },
            { metric: "duration", previous: 20, value: 60 },
            { metric: "average-duration", previous: null, value: 30 },
          ],
        ],
        [
          "aspect_zeta",
          [
            { metric: "events", previous: 1, value: 0 },
            { metric: "duration", previous: 0, value: 0 },
            { metric: "average-duration", previous: null, value: null },
          ],
        ],
      ]);
    });
  });

  describe(settle, () => {
    const outcome = (): {
      clear: Mock;
      fail: Mock;
      key: string;
      parents: string[];
      read: { kind: "events" };
      release: Mock;
    } => ({
      clear: vi.fn(),
      fail: vi.fn(),
      key: "k",
      parents: ["a"],
      read: { kind: "events" },
      release: vi.fn(),
    });

    it("ends the failure its answer covers", async () => {
      const done = outcome();

      settle(Promise.resolve(), done);
      await Promise.resolve();

      expect(done.clear).toHaveBeenCalledExactlyOnceWith("k", ["a"]);
      expect(done.fail).not.toHaveBeenCalled();
    });

    it("lets a failed read be asked again, and notes it under its parents", async () => {
      const done = outcome();
      const error = new Error("failed");

      settle(Promise.reject(error), done);
      await Promise.resolve();
      await Promise.resolve();

      expect(done.release).toHaveBeenCalledExactlyOnceWith();
      expect(done.fail).toHaveBeenCalledExactlyOnceWith("k", error, {
        parents: ["a"],
        read: { kind: "events" },
      });
    });
  });
});
