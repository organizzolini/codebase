import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { useWeekEdges } from "./use-week-edges";

const { addEdgeBlocks, isEdgeId } = renderHook(() => useWeekEdges()).result
  .current;

const OPTIONS = {
  firstDay: "2026-03-01",
  lastDay: "2026-03-07",
  timeZone: "UTC",
};

describe(useWeekEdges, () => {
  describe(addEdgeBlocks, () => {
    it("runs a long event from its real start to midnight on its first day, and from midnight to its real end on its last", () => {
      const long = createRecord(
        "long",
        "2026-03-02T08:10:00Z",
        "2026-03-05T20:00:00Z",
      );
      const { blocks, origins } = addEdgeBlocks([long], OPTIONS);

      expect(blocks.map((block) => block.id)).toStrictEqual([
        "edge:start:long",
        "edge:end:long",
      ]);
      expect(blocks[0]).toMatchObject({
        durationMinutes: 950,
        end: new Date("2026-03-03T00:00:00Z"),
        start: new Date("2026-03-02T08:10:00Z"),
      });
      expect(blocks[1]).toMatchObject({
        end: new Date("2026-03-05T20:00:00Z"),
        start: new Date("2026-03-05T00:00:00Z"),
      });
      expect(origins.get("edge:start:long")).toBe(long);
    });

    it("leaves the days between to the bar", () => {
      const { blocks } = addEdgeBlocks(
        [createRecord("long", "2026-03-02T08:00:00Z", "2026-03-06T08:00:00Z")],
        OPTIONS,
      );

      expect(blocks).toHaveLength(2);
    });

    it("ends a block that finishes at midnight on the day before", () => {
      const { blocks } = addEdgeBlocks(
        [createRecord("long", "2026-03-02T08:00:00Z", "2026-03-05T00:00:00Z")],
        OPTIONS,
      );

      expect(blocks[1]).toMatchObject({
        end: new Date("2026-03-05T00:00:00Z"),
        start: new Date("2026-03-04T00:00:00Z"),
      });
    });

    it("marks no open edge, only the end an event has", () => {
      const long = createRecord(
        "long",
        "2026-03-02T08:00:00Z",
        "2026-03-04T08:00:00Z",
      );
      const { blocks } = addEdgeBlocks(
        [
          { ...long, end: null, id: "starts" },
          { ...long, id: "ends", start: null },
          { ...long, end: null, id: "always", start: null },
        ],
        OPTIONS,
      );

      expect(blocks.map((block) => block.id)).toStrictEqual([
        "edge:start:starts",
        "edge:end:ends",
      ]);
    });

    it("marks only the ends that fall on the days shown", () => {
      const { blocks } = addEdgeBlocks(
        [createRecord("long", "2026-02-20T08:00:00Z", "2026-03-04T08:00:00Z")],
        OPTIONS,
      );

      expect(blocks.map((block) => block.id)).toStrictEqual(["edge:end:long"]);
      expect(
        addEdgeBlocks(
          [
            createRecord(
              "past",
              "2026-03-04T08:00:00Z",
              "2026-03-20T08:00:00Z",
            ),
          ],
          OPTIONS,
        ).blocks.map((block) => block.id),
      ).toStrictEqual(["edge:start:past"]);
    });

    it("reads the time of day in a zone whose formatter writes literals, never a NaN", () => {
      // The formatter's ":" parts are no numbers; they once made every block's time invalid.
      const { blocks } = addEdgeBlocks(
        [createRecord("long", "2026-11-02T08:15:30Z", "2026-11-05T20:45:10Z")],
        { ...OPTIONS, timeZone: "America/New_York" },
      );

      for (const block of blocks) {
        expect(Number.isFinite(block.start?.getTime())).toBe(true);
        expect(Number.isFinite(block.end?.getTime())).toBe(true);
      }
    });

    it("keeps an event that starts and ends on one day whole", () => {
      const events = [
        createRecord("day", "2026-03-02T00:00:00Z", "2026-03-03T00:00:00Z"),
        createRecord("late", "2026-03-02T22:00:00Z", "2026-03-03T00:00:00Z"),
        createRecord("instant", "2026-03-02T10:00:00Z"),
        createRecord("midnight", "2026-03-03T00:00:00Z"),
      ];
      const { blocks, kept } = addEdgeBlocks(events, OPTIONS);

      expect(blocks).toStrictEqual([]);
      expect(kept).toStrictEqual(events);
    });

    it("drops an event that crosses days, though neither of its ends is shown", () => {
      const { blocks, kept } = addEdgeBlocks(
        [createRecord("long", "2026-02-20T08:00:00Z", "2026-03-20T08:00:00Z")],
        OPTIONS,
      );

      expect(blocks).toStrictEqual([]);
      expect(kept).toStrictEqual([]);
    });

    it("keeps an event with no time whole, never throwing", () => {
      const broken = {
        ...createRecord("broken", "2026-03-02T10:00:00Z"),
        end: new Date(Number.NaN),
      };

      expect(addEdgeBlocks([broken], OPTIONS).kept).toStrictEqual([broken]);
    });

    it("blocks each day of an event shorter than a day that runs past midnight", () => {
      const { blocks } = addEdgeBlocks(
        [createRecord("night", "2026-03-02T22:00:00Z", "2026-03-03T02:00:00Z")],
        OPTIONS,
      );

      expect(
        blocks.map(({ durationMinutes, end, start }) => [
          durationMinutes,
          start?.toISOString(),
          end?.toISOString(),
        ]),
      ).toStrictEqual([
        [120, "2026-03-02T22:00:00.000Z", "2026-03-03T00:00:00.000Z"],
        [120, "2026-03-03T00:00:00.000Z", "2026-03-03T02:00:00.000Z"],
      ]);
    });

    it.each([
      // New York skips 02:00 on 8 March 2026, so that day is 23 hours long.
      [
        "March",
        "2026-03-08T05:30:00Z",
        "2026-03-09T06:00:00Z",
        "2026-03-09T04:00:00.000Z",
      ],
      // And repeats 01:00 on 1 November 2026, so that day is 25 hours long.
      [
        "November",
        "2026-11-01T04:30:00Z",
        "2026-11-02T07:00:00Z",
        "2026-11-02T05:00:00.000Z",
      ],
    ])(
      "splits at the zone's real midnight on the day in %s the clocks change",
      (_month, start, end, midnight) => {
        const { blocks } = addEdgeBlocks([createRecord("a", start, end)], {
          firstDay: "2026-01-01",
          lastDay: "2026-12-31",
          timeZone: "America/New_York",
        });

        expect(blocks[0]?.end?.toISOString()).toBe(midnight);
        expect(blocks[1]?.start?.toISOString()).toBe(midnight);
      },
    );

    it.each([
      [
        "March",
        "2026-03-07T12:00:00Z",
        "2026-03-08T20:00:00Z",
        "2026-03-08T05:00:00.000Z",
      ],
      [
        "November",
        "2026-10-31T12:00:00Z",
        "2026-11-01T20:00:00Z",
        "2026-11-01T04:00:00.000Z",
      ],
    ])(
      "starts the last day's block at midnight though the clocks change later that day in %s",
      (_month, start, end, midnight) => {
        const { blocks } = addEdgeBlocks([createRecord("a", start, end)], {
          firstDay: "2026-01-01",
          lastDay: "2026-12-31",
          timeZone: "America/New_York",
        });

        expect(blocks[1]?.start?.toISOString()).toBe(midnight);
      },
    );

    it("reads the days in the data's zone", () => {
      // 22:00 on 1 March in New York is 03:00 on 2 March UTC: before the days shown.
      const { blocks } = addEdgeBlocks(
        [createRecord("long", "2026-03-02T03:00:00Z", "2026-03-04T12:00:00Z")],
        { ...OPTIONS, firstDay: "2026-03-02", timeZone: "America/New_York" },
      );

      expect(blocks.map((block) => block.id)).toStrictEqual(["edge:end:long"]);
      // Midnight in New York, 05:00 UTC on 4 March.
      expect(blocks[0]?.start).toStrictEqual(new Date("2026-03-04T05:00:00Z"));
    });
  });

  describe(isEdgeId, () => {
    it("names the blocks", () => {
      expect(isEdgeId("edge:start:a")).toBe(true);
      expect(isEdgeId("a")).toBe(false);
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useWeekEdges());

    expect(result.current).toStrictEqual({
      addEdgeBlocks: expect.any(Function),
      isEdgeId: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useWeekEdges());
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });
});
