import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNotificationChoice } from "./use-notification-choice";

const SUBSCRIPTION = {
  firstDay: null,
  lastDay: null,
  link: "",
  moments: ["START" as const],
  summaryTime: null,
  summaryZone: null,
};

describe(useNotificationChoice, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useNotificationChoice({ isCurrent: false, subscription: null }),
    );

    expect(result.current).toStrictEqual({
      action: "Turn on",
      isIdle: false,
      moments: ["HAPPEN", "START", "END"],
      onSummaryTime: expect.any(Function),
      onToggle: expect.any(Function),
      summaryTime: null,
      summaryZone: null,
    });
  });

  it("starts from the moments subscribed to, idle until they change", () => {
    const { result } = renderHook(() =>
      useNotificationChoice({ isCurrent: true, subscription: SUBSCRIPTION }),
    );

    expect(result.current).toMatchObject({
      action: "Save",
      isIdle: true,
      moments: ["START"],
    });

    act(() => {
      result.current.onToggle("END", true);
    });

    expect(result.current).toMatchObject({
      isIdle: false,
      moments: ["START", "END"],
    });
  });

  it("takes a daily summary alone, in the browser's zone, once it has a time", () => {
    const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
    const { result } = renderHook(() =>
      useNotificationChoice({ isCurrent: true, subscription: SUBSCRIPTION }),
    );

    act(() => {
      result.current.onToggle("START", false);
      result.current.onSummaryTime("");
    });

    expect(result.current.isIdle).toBe(true);

    act(() => {
      result.current.onSummaryTime("08:30");
    });

    expect(result.current).toMatchObject({
      isIdle: false,
      moments: [],
      summaryTime: "08:30",
      summaryZone: timeZone,
    });
  });

  it("offers to save a summary subscribed to in another zone", () => {
    const { result } = renderHook(() =>
      useNotificationChoice({
        isCurrent: true,
        subscription: {
          ...SUBSCRIPTION,
          summaryTime: "08:30",
          summaryZone: "Antarctica/Troll",
        },
      }),
    );

    expect(result.current).toMatchObject({
      isIdle: false,
      summaryTime: "08:30",
    });
  });

  it("replaces another query, but never with no moment", () => {
    const { result } = renderHook(() =>
      useNotificationChoice({ isCurrent: false, subscription: SUBSCRIPTION }),
    );

    expect(result.current).toMatchObject({ action: "Replace", isIdle: false });

    act(() => {
      result.current.onToggle("START", false);
    });

    expect(result.current.isIdle).toBe(true);
  });
});
