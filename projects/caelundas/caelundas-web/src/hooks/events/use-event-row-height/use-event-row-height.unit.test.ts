import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EVENT_ROW_MINIMUM_HEIGHT } from "../../../components/calendar-events/calendar-event-row/calendar-event-row.constants";

import { useEventRowHeight } from "./use-event-row-height";

import type { CalendarEventTag } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

const { getEventRowHeight } = renderHook(() => useEventRowHeight()).result
  .current;

describe(useEventRowHeight, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventRowHeight());

    expect(result.current).toStrictEqual({
      getEventRowHeight: expect.any(Function) as unknown,
    });
  });

  describe(getEventRowHeight, () => {
    const tags: CalendarEventTag[] = Array.from({ length: 8 }, (_, index) => ({
      depth: 1,
      id: String(index),
      name: "Harmonic 4",
      path: "Type / Harmonic 4",
    }));

    it("is the usual height for an event with no tags", () => {
      expect(getEventRowHeight([], 800)).toBe(EVENT_ROW_MINIMUM_HEIGHT);
    });

    it("adds a line for each line the tags wrap onto", () => {
      const wide = getEventRowHeight(tags, 1600);
      const narrow = getEventRowHeight(tags, 500);

      expect(wide).toBe(72);
      expect(narrow).toBeGreaterThan(wide);
    });

    it("counts a tag that arrives once a path as one pill", () => {
      const [first] = tags;
      const twice = [...tags.slice(0, 2), ...tags.slice(0, 2)];

      expect(first).toBeDefined();
      expect(getEventRowHeight(twice, 500)).toBe(
        getEventRowHeight(tags.slice(0, 2), 500),
      );
    });
  });
});
