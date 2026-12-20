import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../testing/event-record";
import { createTagIndex } from "../../../../../testing/tags/tag-index";

import type { DateRange } from "../../../events/modules/filtering/filtering.types";
import type { GroupNode } from "../../../events/modules/grouping/grouping.types";
import type { MetricsMeasurer } from "./metrics-rows.types";

const PLANET = "0199b1a0-0000-7000-8000-000000000002";
const MARS = "0199b1a0-0000-7000-8000-000000000001";
const VENUS = "0199b1a0-0000-7000-8000-000000000003";

/** Measures a group as the count of its events. */
const count: MetricsMeasurer = (events) => [events.length];

/** A group with the fields a test does not set left at their defaults. */
function node(fields: Partial<GroupNode> & Pick<GroupNode, "id">): GroupNode {
  const events = fields.events ?? [];

  return {
    children: [],
    count: events.length,
    events,
    hasChildren: false,
    key: fields.id,
    label: fields.id,
    level: 0,
    rank: fields.id,
    ...fields,
  };
}

import { MetricsRowsService } from "./metrics-rows.service";

describe(MetricsRowsService, () => {
  const service = new MetricsRowsService();

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MetricsRowsService);

    expect(instance).toBeInstanceOf(MetricsRowsService);
  });

  describe("metrics utilities", () => {
    describe("readZonedStart", () => {
      it("reads the instant a local day starts at, in the zone", () => {
        expect.hasAssertions();

        expect(service.readZonedStart("2026-03-01", "UTC")).toBe(
          Date.parse("2026-03-01T00:00:00Z"),
        );
        expect(service.readZonedStart("2026-03-01", "America/New_York")).toBe(
          Date.parse("2026-03-01T05:00:00Z"),
        );
        expect(service.readZonedStart("2026-07-01", "America/New_York")).toBe(
          Date.parse("2026-07-01T04:00:00Z"),
        );
      });
    });

    describe("shiftDay", () => {
      it("moves a day forward or back across a month", () => {
        expect.hasAssertions();

        expect(service.shiftDay("2026-03-01", -1)).toBe("2026-02-28");
        expect(service.shiftDay("2026-02-28", 2)).toBe("2026-03-02");
      });
    });

    describe("toSpans", () => {
      it("reads the days of the date rule at their zone's midnights, and the days of equal length before", () => {
        expect.hasAssertions();

        expect(
          service.toSpans(["2026-03-08", "2026-03-14"], "UTC", true),
        ).toStrictEqual({
          current: {
            dates: ["2026-03-08", "2026-03-14"],
            end: Date.parse("2026-03-15T00:00:00Z"),
            start: Date.parse("2026-03-08T00:00:00Z"),
          },
          previous: {
            dates: ["2026-03-01", "2026-03-07"],
            end: Date.parse("2026-03-08T00:00:00Z"),
            start: Date.parse("2026-03-01T00:00:00Z"),
          },
        });
      });

      it("leaves out the previous span unless comparing", () => {
        expect.hasAssertions();

        expect(
          service.toSpans(["2026-03-08", "2026-03-14"], "UTC", false)?.previous,
        ).toBeNull();
      });

      it("answers none without a date rule", () => {
        expect.hasAssertions();

        expect(service.toSpans(null, "UTC", false)).toBeNull();
      });
    });

    describe("collectRows", () => {
      it("collects a row a group at its level, labelled as the tree labels it", async () => {
        expect.hasAssertions();

        const tree = [
          node({
            children: [
              node({
                events: [createEventRecord({ id: "a" })],
                id: "/0:2026-03/1:2026-03-04",
              }),
            ],
            events: [
              createEventRecord({ id: "a" }),
              createEventRecord({ id: "b" }),
            ],
            id: "/0:2026-03",
            label: "March 2026",
          }),
        ];
        const { children, levels } = service.collectRows(tree, {
          index: await createTagIndex([]),
          levels: 2,
          measure: count,
          slot: 0,
        });

        expect(children).toStrictEqual([]);
        expect(levels[0]).toStrictEqual([
          {
            id: "/0:2026-03",
            key: "/0:2026-03",
            label: "March 2026",
            parentId: "",
            path: null,
            rank: null,
            slot: 0,
            values: [2],
          },
        ]);
        expect(levels[1]?.[0]).toMatchObject({
          id: "/0:2026-03/1:2026-03-04",
          parentId: "/0:2026-03",
          values: [1],
        });
      });

      it("labels a tag group with its tag key and previews the child tags by key", async () => {
        expect.hasAssertions();

        const index = await createTagIndex([
          {
            children: [
              { id: MARS, key: "planet_mars", name: "Mars" },
              { id: VENUS, key: "planet_venus", name: "Venus" },
            ],
            id: PLANET,
            key: "planet",
            name: "Planet",
          },
        ]);
        const first = createEventRecord({
          allTagIds: new Set([MARS, PLANET]),
          id: "a",
        });
        const second = createEventRecord({
          allTagIds: new Set([MARS, PLANET]),
          id: "b",
        });
        const { children, levels } = service.collectRows(
          [
            node({
              events: [first, second],
              id: "/0:planet",
              key: "planet",
              label: "Planet",
              rank: "00000:Planet",
              tagPath: "Planet",
            }),
          ],
          { index, levels: 1, measure: count, slot: 1 },
        );

        expect(levels[0]?.[0]).toMatchObject({
          key: "planet",
          label: "Planet",
          path: "Planet",
          rank: "00000:Planet",
          slot: 1,
        });
        expect(children).toStrictEqual([
          {
            id: "",
            key: "planet_mars",
            label: "Mars",
            parentId: "/0:planet",
            path: "Planet / Mars",
            rank: "00000:Planet / 00000:Mars",
            slot: 1,
            values: [2],
          },
        ]);
      });

      it("measures a group and its previews inside the days the group holds", async () => {
        expect.hasAssertions();

        const index = await createTagIndex([
          {
            children: [{ id: MARS, key: "planet_mars", name: "Mars" }],
            id: PLANET,
            key: "planet",
            name: "Planet",
          },
        ]);
        const asked: (DateRange | undefined)[] = [];
        const measure: MetricsMeasurer = (events, days) => {
          asked.push(days);

          return [events.length];
        };
        const days: DateRange = ["2026-03-01", "2026-03-31"];

        service.collectRows(
          [
            node({
              days,
              events: [
                createEventRecord({ allTagIds: new Set([MARS]), id: "a" }),
              ],
              id: "/0:planet",
              key: "planet",
              tagPath: "Planet",
            }),
            node({ id: "/0:none", key: null }),
          ],
          { index, levels: 1, measure, slot: 0 },
        );

        expect(asked).toStrictEqual([undefined, days, days]);
      });

      it("previews nothing for a group with no tag key", async () => {
        expect.hasAssertions();

        const index = await createTagIndex([]);

        expect(
          service.collectRows([node({ id: "/0:", key: null })], {
            index,
            levels: 1,
            measure: count,
            slot: 0,
          }).children,
        ).toStrictEqual([]);
      });
    });
  });
});
