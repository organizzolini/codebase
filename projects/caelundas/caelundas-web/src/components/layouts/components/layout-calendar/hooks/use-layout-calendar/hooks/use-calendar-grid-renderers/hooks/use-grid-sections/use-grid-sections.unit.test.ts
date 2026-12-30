import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGridSections } from "./use-grid-sections";

import type { UseGridSectionsProperties } from "./use-grid-sections.types";

const PROPERTIES: UseGridSectionsProperties = {
  events: [],
  groupColors: undefined,
  onOpenDay: undefined,
  timeZone: "UTC",
};

describe(useGridSections, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGridSections(PROPERTIES));

    expect(result.current).toStrictEqual({
      renderAllDaySection: expect.any(Function),
      renderDayHeader: expect.any(Function),
      renderMoreContent: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useGridSections(PROPERTIES));
    const first = result.current;

    rerender();

    expect(result.current.renderAllDaySection).toBe(first.renderAllDaySection);
    expect(result.current.renderDayHeader).toBe(first.renderDayHeader);
    expect(result.current.renderMoreContent).toBe(first.renderMoreContent);
  });
});
