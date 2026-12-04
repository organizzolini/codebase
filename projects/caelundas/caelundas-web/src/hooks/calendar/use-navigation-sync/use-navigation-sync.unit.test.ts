import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useNavigationSync } from "./use-navigation-sync";

import type { CalendarNavigation } from "../../../components/calendar-controls/calendar-navigation-group/calendar-navigation-group.types";

const ANCHOR = new Date(Date.UTC(2026, 10, 24, 12));

describe(useNavigationSync, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useNavigationSync({
        anchor: ANCHOR,
        dayCount: 7,
        onDateChange: vi.fn<(date: Date) => void>(),
        onNavigationChange: vi.fn<(navigation: CalendarNavigation) => void>(),
        timeZone: "UTC",
      }),
    );

    expect(result.current).toStrictEqual({
      navigation: expect.any(Object) as unknown,
    });
  });

  it("tells the toolbar how to step, and steps by the days it lists", () => {
    const onDateChange = vi.fn<(date: Date) => void>();
    const onNavigationChange =
      vi.fn<(navigation: CalendarNavigation) => void>();
    const { result } = renderHook(() =>
      useNavigationSync({
        anchor: ANCHOR,
        dayCount: 7,
        onDateChange,
        onNavigationChange,
        timeZone: "UTC",
      }),
    );

    expect(onNavigationChange).toHaveBeenCalledWith(result.current.navigation);

    result.current.navigation.next();

    expect(onDateChange).toHaveBeenCalledWith(
      new Date(Date.UTC(2026, 10, 24 + 7, 12)),
    );
  });
});
