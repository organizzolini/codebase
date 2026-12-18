import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutToolbar } from "./use-layout-toolbar";

describe(useLayoutToolbar, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutToolbar({
        anchor: new Date("2026-03-04T12:00:00.000Z"),
        timeZone: "UTC",
      }),
    );

    expect(result.current).toStrictEqual({
      handleNavigationChange: expect.any(Function) as unknown,
      layoutClassName: "min-h-0 flex-1",
      sticky: { reference: { current: null }, style: undefined },
      toolbarFilters: undefined,
    });
  });

  it("enables compact toolbar pinning and renders filter controls", () => {
    const { result } = renderHook(() =>
      useLayoutToolbar({
        anchor: new Date("2026-03-04T12:00:00.000Z"),
        compact: true,
        filters: (date) => date.navigation.title,
        layout: "table",
        timeZone: "UTC",
      }),
    );

    expect(result.current.sticky.style).toMatchObject({
      position: "sticky",
      top: 0,
    });
    expect(result.current.toolbarFilters).toBeTypeOf("string");
  });
});
