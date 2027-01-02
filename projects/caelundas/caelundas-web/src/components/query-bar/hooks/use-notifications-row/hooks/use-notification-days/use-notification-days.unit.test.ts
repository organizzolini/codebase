import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNotificationDays } from "./use-notification-days";

describe(useNotificationDays, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useNotificationDays({ subscription: null }),
    );

    expect(result.current).toStrictEqual({ days: "until you turn them off" });
  });

  it.each([
    [null, "2027-01-31", "until Jan 31, 2027"],
    ["2027-01-01", "2027-01-31", "from Jan 1, 2027 until Jan 31, 2027"],
  ])("writes %s to %s", (firstDay, lastDay, days) => {
    const { result } = renderHook(() =>
      useNotificationDays({ subscription: { firstDay, lastDay } }),
    );

    expect(result.current.days).toBe(days);
  });
});
