import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useYearNavigation } from "./use-year-navigation";

const ANCHOR = new Date("2026-03-10T12:00:00Z");

describe(useYearNavigation, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useYearNavigation({
        anchor: ANCHOR,
        onDateChange: vi.fn<(date: Date) => void>(),
      }),
    );

    expect(result.current).toStrictEqual({
      navigation: {
        next: expect.any(Function),
        prev: expect.any(Function),
        title: "2026",
        today: expect.any(Function),
      },
    });
  });

  it("titles the year and steps a whole one from January", () => {
    const onDateChange = vi.fn<(date: Date) => void>();
    const { result } = renderHook(() =>
      useYearNavigation({ anchor: ANCHOR, onDateChange }),
    );
    const { navigation } = result.current;

    navigation.next();
    navigation.prev();

    expect(navigation.title).toBe("2026");
    expect(
      onDateChange.mock.calls.map(([date]) => date.toISOString().slice(0, 10)),
    ).toStrictEqual(["2027-01-01", "2025-01-01"]);
  });

  it("goes to today", () => {
    vi.useFakeTimers({ now: new Date("2028-06-05T12:00:00Z") });

    const onDateChange = vi.fn<(date: Date) => void>();
    const { result } = renderHook(() =>
      useYearNavigation({ anchor: ANCHOR, onDateChange }),
    );

    result.current.navigation.today();
    vi.useRealTimers();

    expect(onDateChange).toHaveBeenCalledExactlyOnceWith(
      new Date("2028-06-05T12:00:00Z"),
    );
  });
});
