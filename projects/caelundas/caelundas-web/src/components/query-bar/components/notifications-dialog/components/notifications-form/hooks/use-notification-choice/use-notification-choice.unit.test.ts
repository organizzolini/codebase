import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNotificationChoice } from "./use-notification-choice";

const SUBSCRIPTION = {
  firstDay: null,
  lastDay: null,
  link: "",
  moments: ["START" as const],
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
      onToggle: expect.any(Function),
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
