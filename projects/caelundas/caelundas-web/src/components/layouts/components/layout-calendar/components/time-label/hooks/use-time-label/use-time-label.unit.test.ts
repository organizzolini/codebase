import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTimeLabel } from "./use-time-label";

import type { UseTimeLabelProperties } from "./use-time-label.types";

describe(useTimeLabel, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useTimeLabel({ day: "2026-03-12", level: "week", opener: undefined }),
    );

    expect(result.current).toStrictEqual({
      handleOpen: undefined,
      handleOpenLevel: undefined,
    });
  });

  it.each([
    ["day", "week"],
    ["week", "day"],
    ["month", "week"],
    ["year", "month"],
  ] as const)("opens the %s's click target, the %s", (level, target) => {
    const opener = vi.fn<NonNullable<UseTimeLabelProperties["opener"]>>();
    const { result } = renderHook(() =>
      useTimeLabel({ day: "2026-03-12", level, opener }),
    );

    result.current.handleOpen?.();

    expect(opener).toHaveBeenCalledExactlyOnceWith(target, "2026-03-12");
  });

  it.each(["minute", "hour"] as const)(
    "opens nothing by a click on the %s, but still by its menu",
    (level) => {
      const opener = vi.fn<NonNullable<UseTimeLabelProperties["opener"]>>();
      const { result } = renderHook(() =>
        useTimeLabel({ day: "2026-03-12", level, opener }),
      );

      result.current.handleOpenLevel?.("month");

      expect(result.current.handleOpen).toBeUndefined();
      expect(opener).toHaveBeenCalledExactlyOnceWith("month", "2026-03-12");
    },
  );
});
