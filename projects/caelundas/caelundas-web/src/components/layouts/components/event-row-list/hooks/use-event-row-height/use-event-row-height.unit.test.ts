import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EVENT_ROW_MINIMUM_HEIGHT } from "../../components/event-row/event-row.constants";

import { useEventRowHeight } from "./use-event-row-height";

import type { EventTagFieldsFragment } from "../../../../../../graphql/generated/operations";

describe(useEventRowHeight, () => {
  const tags: EventTagFieldsFragment[] = Array.from(
    { length: 8 },
    (_, index) => ({
      depth: 1,
      id: String(index),
      name: "Harmonic 4",
      names: ["Type", "Harmonic 4"],
      path: "type_harmonic-4",
    }),
  );

  it("returns its result", () => {
    const { result } = renderHook(() => useEventRowHeight());

    expect(result.current).toStrictEqual({
      getEventRowHeight: expect.any(Function),
    });
  });

  it("is the usual height for an event with no tags", () => {
    const { result } = renderHook(() => useEventRowHeight());

    expect(result.current.getEventRowHeight([], 800)).toBe(
      EVENT_ROW_MINIMUM_HEIGHT,
    );
  });

  it("adds a line for each line the tags wrap onto", () => {
    const { result } = renderHook(() => useEventRowHeight());
    const wide = result.current.getEventRowHeight(tags, 1600);
    const narrow = result.current.getEventRowHeight(tags, 500);

    expect(wide).toBe(72);
    expect(narrow).toBeGreaterThan(wide);
  });

  it("counts a tag that arrives once a path as one pill", () => {
    const { result } = renderHook(() => useEventRowHeight());
    const [first] = tags;
    const twice = [...tags.slice(0, 2), ...tags.slice(0, 2)];

    expect(first).toBeDefined();
    expect(result.current.getEventRowHeight(twice, 500)).toBe(
      result.current.getEventRowHeight(tags.slice(0, 2), 500),
    );
  });
});
