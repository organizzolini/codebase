import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useRangeNavigation } from "./use-range-navigation";

import type { DateRangeValue } from "../../../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { ToolbarNavigation } from "../use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { UseRangeNavigationOptions } from "./use-range-navigation.types";

function createOptions(): UseRangeNavigationOptions {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    lastDay: "2026-03-07",
    onNavigationChange: vi.fn<() => void>(),
    onRangeChange: vi.fn<() => void>(),
    timeZone: "America/New_York",
  };
}

function navigate(
  context: Omit<UseRangeNavigationOptions, "onNavigationChange"> & {
    onNavigationChange?: UseRangeNavigationOptions["onNavigationChange"];
  },
): ToolbarNavigation {
  return renderHook(() =>
    useRangeNavigation({ onNavigationChange: vi.fn(), ...context }),
  ).result.current.navigation;
}

describe(useRangeNavigation, () => {
  it("returns its result", () => {
    const options = createOptions();
    const { result } = renderHook(() => useRangeNavigation(options));

    expect(result.current).toStrictEqual({
      navigation: expect.objectContaining({
        title: "2026-03-01 – 2026-03-07",
      }) as unknown,
    });
  });

  it("tells the toolbar the days it steps by", () => {
    const options = createOptions();
    const { result } = renderHook(() => useRangeNavigation(options));

    expect(options.onNavigationChange).toHaveBeenCalledWith(
      result.current.navigation,
    );
  });

  it("steps the range by its own length", () => {
    const options = createOptions();
    const { result } = renderHook(() => useRangeNavigation(options));

    result.current.navigation.next();

    expect(options.onRangeChange).toHaveBeenCalledWith({
      from: "2026-03-08",
      to: "2026-03-14",
    });
  });

  it("keeps the same navigation across a rerender", () => {
    const options = createOptions();
    const { rerender, result } = renderHook(() => useRangeNavigation(options));
    const first = result.current.navigation;

    rerender();

    expect(result.current.navigation).toBe(first);
    expect(options.onNavigationChange).toHaveBeenCalledTimes(1);
  });

  describe("navigation", () => {
    const navigation = {
      anchor: new Date("2026-03-10T12:00:00.000Z"),
      timeZone: "UTC",
    };

    it("titles the days listed, the whole month without a last day", () => {
      expect(navigate(navigation).title).toBe("2026-03-01 – 2026-03-31");
      expect(navigate({ ...navigation, lastDay: "2026-03-19" }).title).toBe(
        "2026-03-10 – 2026-03-19",
      );
    });

    it("steps a whole month to the next and the previous", () => {
      const onRangeChange = vi.fn<(range: DateRangeValue) => void>();
      const stepped = navigate({ ...navigation, onRangeChange });

      stepped.next();
      stepped.prev();

      expect(onRangeChange.mock.calls).toStrictEqual([
        [{ from: "2026-04-01", to: "2026-04-30" }],
        [{ from: "2026-02-01", to: "2026-02-28" }],
      ]);
    });

    it("steps a whole month across a year boundary", () => {
      const onRangeChange = vi.fn<(range: DateRangeValue) => void>();
      const stepped = navigate({
        anchor: new Date("2026-01-10T12:00:00.000Z"),
        onRangeChange,
        timeZone: "UTC",
      });

      stepped.next();
      stepped.prev();

      expect(onRangeChange.mock.calls).toStrictEqual([
        [{ from: "2026-02-01", to: "2026-02-28" }],
        [{ from: "2025-12-01", to: "2025-12-31" }],
      ]);
    });

    it("steps a range by its own length", () => {
      const onRangeChange = vi.fn<(range: DateRangeValue) => void>();
      const stepped = navigate({
        ...navigation,
        lastDay: "2026-03-19",
        onRangeChange,
      });

      stepped.next();
      stepped.prev();

      expect(onRangeChange.mock.calls).toStrictEqual([
        [{ from: "2026-03-20", to: "2026-03-29" }],
        [{ from: "2026-02-28", to: "2026-03-09" }],
      ]);
    });

    it("goes to the month of today, or to a range of the same length from today", () => {
      vi.useFakeTimers({ now: new Date("2026-06-15T12:00:00.000Z") });
      const onRangeChange = vi.fn<(range: DateRangeValue) => void>();

      navigate({ ...navigation, onRangeChange }).today();
      navigate({
        ...navigation,
        lastDay: "2026-03-19",
        onRangeChange,
      }).today();
      vi.useRealTimers();

      expect(onRangeChange.mock.calls).toStrictEqual([
        [{ from: "2026-06-01", to: "2026-06-30" }],
        [{ from: "2026-06-15", to: "2026-06-24" }],
      ]);
    });

    it("steps a range that crosses a daylight saving change by its own length", () => {
      const onRangeChange = vi.fn<(range: DateRangeValue) => void>();
      const stepped = navigate({
        anchor: new Date("2026-03-04T12:00:00.000Z"),
        lastDay: "2026-03-10",
        onRangeChange,
        timeZone: "America/New_York",
      });

      stepped.next();
      stepped.prev();

      expect(onRangeChange.mock.calls).toStrictEqual([
        [{ from: "2026-03-11", to: "2026-03-17" }],
        [{ from: "2026-02-25", to: "2026-03-03" }],
      ]);
    });

    it("goes to a range of the same length from today across a daylight saving change", () => {
      vi.useFakeTimers({ now: new Date("2026-03-08T12:00:00.000Z") });
      const onRangeChange = vi.fn<(range: DateRangeValue) => void>();

      navigate({
        anchor: new Date("2026-03-01T12:00:00.000Z"),
        lastDay: "2026-03-07",
        onRangeChange,
        timeZone: "America/New_York",
      }).today();
      vi.useRealTimers();

      expect(onRangeChange.mock.calls).toStrictEqual([
        [{ from: "2026-03-08", to: "2026-03-14" }],
      ]);
    });

    it("moves nothing without a handler", () => {
      expect(() => {
        navigate(navigation).next();
      }).not.toThrow();
    });
  });
});
