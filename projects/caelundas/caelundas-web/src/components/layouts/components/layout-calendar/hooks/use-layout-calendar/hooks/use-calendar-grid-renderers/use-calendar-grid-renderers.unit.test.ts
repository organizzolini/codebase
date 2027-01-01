import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarGridRenderers } from "./use-calendar-grid-renderers";

const PROPERTIES = { origins: new Map() };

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
