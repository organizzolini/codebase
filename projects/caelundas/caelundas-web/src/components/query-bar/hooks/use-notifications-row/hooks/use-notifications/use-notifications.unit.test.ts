import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveNotificationsApi } from "../../../../../../../testing/api/notifications-api";
import { createQueryWrapper } from "../../../../../../../testing/api/query-client";
import {
  PUSH_ENDPOINT,
  stubPushBrowser,
} from "../../../../../../../testing/browser/push-browser";

import { useNotifications } from "./use-notifications";

import type { NotificationRequest } from "./use-notifications.types";

const REQUEST: NotificationRequest = {
  link: "?layout=table",
  moments: ["START"],
  summaryTime: "08:30",
  summaryZone: "Asia/Tokyo",
};

const SUBSCRIPTION = {
  firstDay: null,
  lastDay: null,
  link: "?layout=grid",
  moments: ["END" as const],
  summaryTime: null,
  summaryZone: null,
};

function renderNotifications(): ReturnType<
  typeof renderHook<ReturnType<typeof useNotifications>, unknown>
> {
  return renderHook(() => useNotifications(), {
    wrapper: createQueryWrapper(),
  });
}

describe(useNotifications, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNotifications(), {
      wrapper: createQueryWrapper(),
    });

    expect(result.current).toStrictEqual({
      error: null,
      isLoading: false,
      isOffered: false,
      isOn: false,
      pending: undefined,
      subscription: null,
      support: "none",
      turnOff: expect.any(Function),
      turnOn: expect.any(Function),
    });
  });

  it("offers nothing while the server has no key", async () => {
    stubPushBrowser({ isSubscribed: true });
    serveNotificationsApi({ publicKey: null, subscription: SUBSCRIPTION });
    const { result } = renderNotifications();

    await waitFor(() => {
      expect(result.current.subscription).not.toBeNull();
    });
    expect(result.current.isOffered).toBe(false);
  });

  it("turns a query on, and then tells its caller", async () => {
    stubPushBrowser();
    const sent = serveNotificationsApi();
    const onDone = vi.fn();
    const { result } = renderNotifications();
    await waitFor(() => {
      expect(result.current.isOffered).toBe(true);
    });

    act(() => {
      result.current.turnOn(REQUEST, onDone);
    });

    await waitFor(() => {
      expect(result.current.subscription?.link).toBe(REQUEST.link);
    });
    expect(sent.subscribed).toStrictEqual([
      {
        ...REQUEST,
        authenticationSecret: "auth-key",
        endpoint: PUSH_ENDPOINT,
        publicKey: "public-key",
      },
    ]);
    expect(onDone).toHaveBeenCalledWith();
  });

  it("keeps what is on when the server refuses another", async () => {
    stubPushBrowser({ isSubscribed: true });
    serveNotificationsApi({
      refusal: "Too many.",
      subscription: SUBSCRIPTION,
    });
    const { result } = renderNotifications();
    await waitFor(() => {
      expect(result.current.isOffered).toBe(true);
    });

    act(() => {
      result.current.turnOn(REQUEST);
    });

    await waitFor(() => {
      expect(result.current.error?.message).toBe("Too many.");
    });
    expect(result.current.subscription).toStrictEqual(SUBSCRIPTION);
  });

  it("sends changes one at a time, so the last one asked for stands", async () => {
    stubPushBrowser();
    const sent = serveNotificationsApi();
    const onDone = vi.fn();
    const { result } = renderNotifications();
    await waitFor(() => {
      expect(result.current.isOffered).toBe(true);
    });

    act(() => {
      result.current.turnOn(REQUEST, onDone);
      result.current.turnOn({ ...REQUEST, moments: ["END"] });
    });

    await waitFor(() => {
      expect(result.current.subscription?.moments).toStrictEqual(["END"]);
    });
    expect(sent.subscribed.map(({ moments }) => moments)).toStrictEqual([
      ["START"],
      ["END"],
    ]);
    expect(result.current.pending).toBeUndefined();
    expect(onDone).toHaveBeenCalledExactlyOnceWith();
  });

  it.each([
    { isOn: true, lastDay: null },
    { isOn: true, lastDay: "2999-12-31" },
    { isOn: false, lastDay: "2020-12-31" },
  ])("is on until $lastDay: $isOn", async ({ isOn, lastDay }) => {
    stubPushBrowser({ isSubscribed: true });
    serveNotificationsApi({ subscription: { ...SUBSCRIPTION, lastDay } });
    const { result } = renderNotifications();

    await waitFor(() => {
      expect(result.current.subscription).not.toBeNull();
    });
    expect(result.current.isOn).toBe(isOn);
  });

  it("is off for an address made with an earlier server key", async () => {
    stubPushBrowser({ isSubscribed: true, serverKey: "b2xk" });
    serveNotificationsApi({
      publicKey: "bmV3",
      subscription: SUBSCRIPTION,
    });
    const { result } = renderNotifications();

    await waitFor(() => {
      expect(result.current.isOffered).toBe(true);
    });
    expect(result.current.subscription).toBeNull();
  });

  it("turns off on the server and in the browser", async () => {
    const browser = stubPushBrowser({ isSubscribed: true });
    const sent = serveNotificationsApi({ subscription: SUBSCRIPTION });
    const { result } = renderNotifications();
    await waitFor(() => {
      expect(result.current.subscription).not.toBeNull();
    });

    act(() => {
      result.current.turnOff();
    });

    await waitFor(() => {
      expect(result.current.subscription).toBeNull();
    });
    expect(sent.unsubscribed).toStrictEqual([PUSH_ENDPOINT]);
    expect(browser.getEndpoint()).toBeNull();
  });
});
