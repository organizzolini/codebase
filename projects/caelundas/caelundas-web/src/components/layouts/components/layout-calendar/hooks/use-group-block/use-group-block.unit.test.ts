import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { groupNode } from "../../../../../../../testing/calendar/calendar-builders";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import { useGroupBlock } from "./use-group-block";

const { getSpansOf, getSpanStyle, placeSpans } = renderHook(() =>
  useGroupBlock(),
).result.current;

const span = (start: string, end: string): { end: Date; start: Date } => ({
  end: new Date(`2026-03-04T${end}:00Z`),
  start: new Date(`2026-03-04T${start}:00Z`),
});

describe(useGroupBlock, () => {
  describe(placeSpans, () => {
    it("places each span at its start and as tall as it runs", () => {
      const { minutes, placed } = placeSpans(
        [span("10:00", "12:00"), span("13:00", "14:00")],
        10,
      );

      expect(placed.map(({ height, top }) => [top, height])).toStrictEqual([
        [0, 120],
        [180, 60],
      ]);
      expect(minutes).toBe(240);
    });

    it("puts overlapping spans side by side in lanes", () => {
      const { placed } = placeSpans(
        [
          span("09:13", "12:00"),
          span("10:00", "11:00"),
          span("13:00", "14:00"),
        ],
        10,
      );

      expect(placed.map(({ lane, lanes }) => [lane, lanes])).toStrictEqual([
        [0, 2],
        [1, 2],
        [0, 1],
      ]);
    });

    it("draws an instant, and a span shorter than the least, at the least", () => {
      const { placed } = placeSpans([span("10:00", "10:00")], 23);

      expect(placed[0]?.height).toBe(23);
    });

    it("sorts unsorted spans by start, keeping those that start together as they came", () => {
      const first = { ...span("10:00", "11:00"), id: "first" };
      const tie = { ...span("10:00", "10:30"), id: "tie" };
      const early = { ...span("09:00", "09:30"), id: "early" };
      const { placed } = placeSpans([first, tie, early], 10);

      expect(placed.map(({ item }) => item.id)).toStrictEqual([
        "early",
        "first",
        "tie",
      ]);
    });

    it("makes the next span's lane free once the last has ended", () => {
      const { placed } = placeSpans(
        [
          span("10:00", "11:00"),
          span("10:30", "12:00"),
          span("11:00", "11:30"),
        ],
        10,
      );

      expect(placed.map(({ lane }) => lane)).toStrictEqual([0, 1, 0]);
    });
  });

  describe(getSpanStyle, () => {
    it("writes the lane and time as percents of the block, with a gap between lanes", () => {
      const [placed] = placeSpans(
        [span("10:00", "11:00"), span("10:00", "10:30")],
        10,
      ).placed;

      expect(placed && getSpanStyle(placed, 60)).toStrictEqual({
        height: "100%",
        left: "calc((100% + 0.25rem) * 0)",
        top: "0%",
        width: "calc((100% + 0.25rem) / 2 - 0.25rem)",
      });
    });
  });

  describe(getSpansOf, () => {
    it("spans each group from its earliest start to its latest end", () => {
      const early = createRecord(
        "a",
        "2026-03-04T10:00:00Z",
        "2026-03-04T11:00:00Z",
      );
      const late = createRecord(
        "b",
        "2026-03-04T12:00:00Z",
        "2026-03-04T15:00:00Z",
      );
      const group = groupNode({
        events: [late, early],
        id: "g",
        label: "G",
        rank: "g",
      });

      expect(getSpansOf([group])).toStrictEqual([
        { end: late.end, group, start: early.start },
      ]);
      expect(getSpansOf([])).toStrictEqual([]);
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useGroupBlock());

    expect(result.current).toStrictEqual({
      getSpansOf: expect.any(Function),
      getSpanStyle: expect.any(Function),
      placeSpans: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useGroupBlock());
    const first = result.current;

    rerender();

    expect(result.current.getSpansOf).toBe(first.getSpansOf);
    expect(result.current.getSpanStyle).toBe(first.getSpanStyle);
    expect(result.current.placeSpans).toBe(first.placeSpans);
  });
});
