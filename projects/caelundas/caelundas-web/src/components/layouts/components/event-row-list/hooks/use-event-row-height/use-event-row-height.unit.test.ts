import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EVENT_ROW_MINIMUM_HEIGHT } from "../../components/event-row/event-row.constants";

import { useEventRowHeight } from "./use-event-row-height";

import type { EventAttributeFieldsFragment } from "../../../../../../graphql/generated/operations";

describe(useEventRowHeight, () => {
  const attributes: EventAttributeFieldsFragment[] = Array.from(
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

  it("is the usual height for an event with no attributes", () => {
    const { result } = renderHook(() => useEventRowHeight());

    expect(result.current.getEventRowHeight([], 800)).toBe(
      EVENT_ROW_MINIMUM_HEIGHT,
    );
  });

  it("adds a line for each line the attributes wrap onto", () => {
    const { result } = renderHook(() => useEventRowHeight());
    const wide = result.current.getEventRowHeight(attributes, 1600);
    const narrow = result.current.getEventRowHeight(attributes, 500);

    expect(wide).toBe(72);
    expect(narrow).toBeGreaterThan(wide);
  });

  it("counts an attribute that arrives once a path as one pill", () => {
    const { result } = renderHook(() => useEventRowHeight());
    const [first] = attributes;
    const twice = [...attributes.slice(0, 2), ...attributes.slice(0, 2)];

    expect(first).toBeDefined();
    expect(result.current.getEventRowHeight(twice, 500)).toBe(
      result.current.getEventRowHeight(attributes.slice(0, 2), 500),
    );
  });
});
