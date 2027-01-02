import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useNotificationChoice } from "./use-notification-choice";

import type { NotificationRequest } from "../use-notifications/use-notifications.types";
import type {
  UseNotificationChoiceParameters,
  UseNotificationChoiceResult,
} from "./use-notification-choice.types";

const { timeZone: ZONE } = Intl.DateTimeFormat().resolvedOptions();
const SUBSCRIPTION = {
  firstDay: null,
  lastDay: null,
  link: "?body=moon&layout=grid",
  moments: ["START" as const],
  summaryTime: null,
  summaryZone: null,
};

const NOTIFICATIONS: UseNotificationChoiceParameters["notifications"] = {
  error: null,
  isLoading: false,
  isOffered: true,
  isOn: false,
  pending: undefined,
  subscription: null,
  support: "ready",
  turnOff: vi.fn(),
  turnOn: vi.fn(),
};

/** Renders the hook on a page's query, over what the browser is notified of. */
function renderChoice({
  isCurrent = true,
  link = "?body=moon",
  ...given
}: Partial<Omit<UseNotificationChoiceParameters, "notifications">> &
  Partial<UseNotificationChoiceParameters["notifications"]> = {}): Readonly<{
  rerender: (
    next: Partial<UseNotificationChoiceParameters["notifications"]>,
    link?: string,
  ) => void;
  result: { current: UseNotificationChoiceResult };
  turnOff: ReturnType<typeof vi.fn>;
  turnOn: ReturnType<
    typeof vi.fn<(request: NotificationRequest, onDone?: () => void) => void>
  >;
}> {
  const turnOff = vi.fn();
  const turnOn =
    vi.fn<(request: NotificationRequest, onDone?: () => void) => void>();
  const notifications = {
    ...NOTIFICATIONS,
    isOn: (given.subscription ?? null) !== null,
    turnOff,
    turnOn,
    ...given,
  };
  const { rerender, result } = renderHook(useNotificationChoice, {
    initialProps: { isCurrent, link, notifications },
  });

  return {
    rerender: (next, nextLink = link) => {
      rerender({
        isCurrent,
        link: nextLink,
        notifications: { ...notifications, ...next },
      });
    },
    result,
    turnOff,
    turnOn,
  };
}

describe(useNotificationChoice, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useNotificationChoice({
        isCurrent: false,
        link: "?body=moon",
        notifications: NOTIFICATIONS,
      }),
    );

    expect(result.current).toStrictEqual({
      choice: {
        moments: ["HAPPEN", "START", "END"],
        summaryTime: null,
        summaryZone: null,
      },
      error: undefined,
      isEmpty: false,
      isOn: false,
      send: expect.any(Function),
      setSummaryTime: expect.any(Function),
      toggle: expect.any(Function),
      toggleMoment: expect.any(Function),
      turnOff: expect.any(Function),
      zone: ZONE,
    });
  });

  it("keeps a choice until the page's query is turned on with it", () => {
    const { result, turnOn } = renderChoice({ isCurrent: false });

    act(() => {
      result.current.toggleMoment("START");
    });
    act(() => {
      result.current.setSummaryTime("08:30");
    });

    expect(turnOn).not.toHaveBeenCalled();

    act(() => {
      result.current.toggle();
    });

    expect(turnOn).toHaveBeenCalledExactlyOnceWith(
      {
        link: "?body=moon",
        moments: ["HAPPEN", "END"],
        summaryTime: "08:30",
        summaryZone: ZONE,
      },
      expect.any(Function),
    );

    act(() => {
      turnOn.mock.calls[0]?.[1]?.();
    });

    expect(result.current.choice.moments).toHaveLength(3);
  });

  it("turns nothing on without a query", () => {
    const turnOn = vi.fn();
    const { result } = renderHook(() =>
      useNotificationChoice({
        isCurrent: false,
        link: undefined,
        notifications: { ...NOTIFICATIONS, turnOn },
      }),
    );

    act(() => {
      result.current.toggle();
    });

    expect(turnOn).not.toHaveBeenCalled();
  });

  it("saves each change at once while on, by the link subscribed with", () => {
    const { result, turnOn } = renderChoice({ subscription: SUBSCRIPTION });

    expect(result.current.isOn).toBe(true);

    act(() => {
      result.current.toggleMoment("END");
    });

    expect(turnOn).toHaveBeenCalledExactlyOnceWith(
      {
        link: SUBSCRIPTION.link,
        moments: ["START", "END"],
        summaryTime: null,
        summaryZone: null,
      },
      undefined,
    );
  });

  it("shows a change asked for before it is saved, and adds the next to it", () => {
    const { rerender, result, turnOn } = renderChoice({
      subscription: SUBSCRIPTION,
    });

    rerender({
      pending: { ...SUBSCRIPTION, moments: ["START", "END"] },
      subscription: SUBSCRIPTION,
    });

    expect(result.current.choice.moments).toStrictEqual(["START", "END"]);

    act(() => {
      result.current.toggleMoment("START");
    });

    expect(turnOn.mock.calls[0]?.[0].moments).toStrictEqual(["END"]);
  });

  it("is on as soon as it is asked for, and off as soon as it is not wanted", () => {
    const { rerender, result } = renderChoice({ isCurrent: false });

    rerender({
      pending: { ...SUBSCRIPTION, link: "?body=moon" },
    });

    expect(result.current.isOn).toBe(true);

    rerender({ pending: null });

    expect(result.current.isOn).toBe(false);
  });

  it("turns off with nothing left to be notified of, keeping that choice", () => {
    const { rerender, result, turnOff, turnOn } = renderChoice({
      subscription: SUBSCRIPTION,
    });

    act(() => {
      result.current.toggleMoment("START");
    });
    rerender({ isOn: false, subscription: null });

    expect(turnOff).toHaveBeenCalledTimes(1);
    expect(turnOn).not.toHaveBeenCalled();
    expect(result.current.isEmpty).toBe(true);
  });

  it("keeps the choice of a query turned off", () => {
    const { rerender, result, turnOff } = renderChoice({
      subscription: SUBSCRIPTION,
    });

    act(() => {
      result.current.toggle();
    });
    rerender({ isOn: false, subscription: null });

    expect(turnOff).toHaveBeenCalledTimes(1);
    expect(result.current.choice.moments).toStrictEqual(["START"]);
  });

  it("starts from another query's choice, in the browser's own zone", () => {
    const { result } = renderChoice({
      isCurrent: false,
      subscription: {
        ...SUBSCRIPTION,
        summaryTime: "08:30",
        summaryZone: "Antarctica/Troll",
      },
    });

    expect(result.current).toMatchObject({
      choice: {
        moments: ["START"],
        summaryTime: "08:30",
        summaryZone: ZONE,
      },
      isOn: false,
    });
  });

  it("keeps the zone of a summary that is on until its time is set again", () => {
    const { result, turnOn } = renderChoice({
      subscription: {
        ...SUBSCRIPTION,
        summaryTime: "08:30",
        summaryZone: "Antarctica/Troll",
      },
    });

    expect(result.current.choice.summaryZone).toBe("Antarctica/Troll");

    act(() => {
      result.current.setSummaryTime("08:30");
    });

    expect(turnOn.mock.calls[0]?.[0].summaryZone).toBe(ZONE);
  });

  it("says why a change failed on the query it was asked of alone", () => {
    const { rerender, result } = renderChoice({ isCurrent: false });

    act(() => {
      result.current.toggle();
    });
    rerender({ error: new Error("Too many.") });

    expect(result.current.error).toBe("Too many.");

    rerender({ error: new Error("Too many.") }, "?body=sun");

    expect(result.current.error).toBeUndefined();
  });

  it("drops a refusal once the choice it was of changes", () => {
    const { rerender, result } = renderChoice({ isCurrent: false });

    act(() => {
      result.current.toggle();
    });
    rerender({ error: new Error("Too many.") });
    act(() => {
      result.current.toggleMoment("START");
    });

    expect(result.current.error).toBeUndefined();
  });
});
