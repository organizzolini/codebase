import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_ANCHOR } from "../../layouts-skeleton.constants";

import { useSkeletonDays } from "./use-skeleton-days";

import type { UseSkeletonDaysOptions } from "./use-skeleton-days.types";

const RULES = [
  {
    field: "date",
    operator: "BETWEEN" as const,
    values: ["2026-03-08", "2026-03-14"],
  },
];

function readDays(
  options: Partial<UseSkeletonDaysOptions> = {},
): ReturnType<typeof useSkeletonDays> {
  return renderHook(() =>
    useSkeletonDays({
      isHydrated: true,
      layout: "timeline",
      rules: undefined,
      ...options,
    }),
  ).result.current;
}

describe(useSkeletonDays, () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 11, 30, 9), toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkeletonDays({
        isHydrated: true,
        layout: "calendar-month",
        rules: undefined,
      }),
    );

    expect(result.current).toStrictEqual({
      anchor: new Date("2026-12-30T12:00:00.000Z"),
      scale: "month",
      today: "2026-12-30",
    });
  });

  it("opens on the link's days, at the scale that holds them", () => {
    expect(readDays({ rules: RULES })).toMatchObject({
      anchor: new Date("2026-03-08T12:00:00.000Z"),
      scale: "week",
    });
  });

  it("names no day until the page has hydrated, whose build knew none", () => {
    expect(readDays({ isHydrated: false, rules: RULES })).toStrictEqual({
      anchor: DEFAULT_ANCHOR,
      scale: "month",
      today: undefined,
    });
  });
});
