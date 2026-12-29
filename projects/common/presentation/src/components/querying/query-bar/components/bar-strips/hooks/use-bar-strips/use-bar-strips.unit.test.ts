import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useBarStrips } from "./use-bar-strips";

import type { FilterDateRange } from "../../../date-facet/date-facet.types";

const BAR_MENU = { placeholder: "Find" };
const DATE: FilterDateRange = {
  navigation: {
    next: () => null,
    prev: () => null,
    title: "March 2026",
    today: () => null,
  },
};
const VIEW_MENU = { placeholder: "Find a view" };

describe(useBarStrips, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useBarStrips({}));

    expect(Object.keys(result.current)).toStrictEqual([
      "hidden",
      "presentation",
      "toStripParts",
    ]);
  });

  it("hides the strips the page leaves out", () => {
    const { result } = renderHook(() =>
      useBarStrips({ strips: ["layout", "display", "view", "select"] }),
    );

    expect(result.current.hidden).toStrictEqual([
      "group",
      "sort",
      "filter",
      "page",
    ]);
  });

  it("gives a strip its own menu, else the bar's", () => {
    const { result } = renderHook(() =>
      useBarStrips({
        menus: BAR_MENU,
        stripMenus: { view: VIEW_MENU },
      }),
    );

    expect(result.current.toStripParts("view").menus).toBe(VIEW_MENU);
    expect(result.current.toStripParts("sort").menus).toBe(BAR_MENU);
  });

  it("puts the days in Filter and the held levels in Group", () => {
    const locked = { before: [] };
    const { result } = renderHook(() =>
      useBarStrips({
        date: DATE,
        locked,
      }),
    );

    expect(result.current.toStripParts("filter").facets?.before).toHaveLength(
      1,
    );
    expect(result.current.toStripParts("group").facets).toBe(locked);
    expect(result.current.toStripParts("sort").facets).toBeUndefined();
  });
});
