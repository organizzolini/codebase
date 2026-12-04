import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../testing/calendar/calendar-records";

import { useSpanLayout } from "./hooks/use-span-layout/use-span-layout";
import { useGroupSpans } from "./use-group-spans";

const { placeSpans } = renderHook(() => useSpanLayout()).result.current;
const { getOpenBlockMinutes, getSpansOf, getSpanStyle } = renderHook(() =>
  useGroupSpans(),
).result.current;

const span = (start: string, end: string): { end: Date; start: Date } => ({
  end: new Date(`2026-03-04T${end}:00Z`),
  start: new Date(`2026-03-04T${start}:00Z`),
});

describe(useGroupSpans, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupSpans());

    expect(result.current).toStrictEqual({
      getOpenBlockMinutes: expect.any(Function) as unknown,
      getSpansOf: expect.any(Function) as unknown,
      getSpanStyle: expect.any(Function) as unknown,
      placeSpans: expect.any(Function) as unknown,
    });
  });

  describe("calendar-group-block utilities", () => {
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
      it("writes the lane and time as percents of the block", () => {
        const [placed] = placeSpans(
          [span("10:00", "11:00"), span("10:00", "10:30")],
          10,
        ).placed;

        expect(placed && getSpanStyle(placed, 60)).toStrictEqual({
          height: "100%",
          left: "0%",
          top: "0%",
          width: "50%",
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
        const group = {
          color: undefined,
          events: [late, early],
          id: "g",
          key: "g",
          label: "G",
          rank: "g",
        };

        expect(getSpansOf([group])).toStrictEqual([
          { end: late.end, group, start: early.start },
        ]);
        expect(getSpansOf([])).toStrictEqual([]);
      });
    });

    describe(getOpenBlockMinutes, () => {
      it("is the header and the room the events take, so a short span still fits its cards", () => {
        const events = [span("10:00", "10:05"), span("10:00", "10:05")];

        // Two overlapping short events side by side need one card's height.
        expect(getOpenBlockMinutes(events)).toBe(26 + 23);
      });

      it("adds a header for each nested level, and stops at the cap", () => {
        expect(getOpenBlockMinutes([span("10:00", "10:05")], 1)).toBe(
          26 * 2 + 23,
        );
        expect(getOpenBlockMinutes([span("00:00", "23:00")])).toBe(600);
      });
    });
  });
});
