import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarGridRenderers } from "./use-calendar-grid-renderers";

const PROPERTIES = {
  clustered: {
    events: [],
    expanded: new Set<string>(),
    groups: new Map(),
    handleEventClick: () => {},
    members: new Map(),
    origins: new Map(),
  },
  fields: [],
  groupColors: undefined,
  grouping: { facets: [] },
  timeZone: "UTC",
};

describe(useCalendarGridRenderers, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarGridRenderers(PROPERTIES));

    expect(result.current).toStrictEqual({
      renderEvent: expect.any(Function),
    });
  });

  it("draws an event with no data as its title", () => {
    const { result } = renderHook(() => useCalendarGridRenderers(PROPERTIES));

    expect(
      result.current.renderEvent({
        occurrence: { event: { title: "Title" }, eventId: "a" },
      } as never),
    ).toBe("Title");
  });
});
