import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  PUSH_ENDPOINT,
  stubPushBrowser,
} from "../../../../../../../../../testing/browser/push-browser";

import { usePushBrowser } from "./use-push-browser";

import type { UsePushBrowserResult } from "./use-push-browser.types";

function readHook(): UsePushBrowserResult {
  return renderHook(() => usePushBrowser()).result.current;
}

describe(usePushBrowser, () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "standalone");
  });

  it("returns its result", () => {
    const { result } = renderHook(() => usePushBrowser());

    expect(result.current).toStrictEqual({
      isSignedWith: expect.any(Function),
      readEndpoint: expect.any(Function),
      subscribe: expect.any(Function),
      support: "none",
      unsubscribe: expect.any(Function),
    });
  });

  it("tells an address made with another server key", async () => {
    // "-_8" is base64url, which btoa writes as "+/8=".
    stubPushBrowser({ isSubscribed: true, serverKey: "+/8=" });
    const { isSignedWith } = readHook();

    await expect(isSignedWith("-_8")).resolves.toBe(true);
    await expect(isSignedWith("bmV3")).resolves.toBe(false);
  });

  it("has no address where the browser takes no notifications", async () => {
    const { readEndpoint, support } = readHook();

    expect(support).toBe("none");
    await expect(readEndpoint()).resolves.toBeNull();
  });

  it("asks an iPhone to install the site first", () => {
    Object.defineProperty(navigator, "standalone", {
      configurable: true,
      value: false,
    });

    expect(readHook().support).toBe("install");
  });

  it("gives the address and keys the push service made", async () => {
    const browser = stubPushBrowser();
    const { readEndpoint, subscribe, support } = readHook();

    expect(support).toBe("ready");
    await expect(readEndpoint()).resolves.toBeNull();
    await expect(subscribe("server-key")).resolves.toStrictEqual({
      authenticationSecret: "auth-key",
      endpoint: PUSH_ENDPOINT,
      publicKey: "public-key",
    });
    await expect(readEndpoint()).resolves.toBe(PUSH_ENDPOINT);
    expect(browser.subscribe).toHaveBeenCalledWith({
      applicationServerKey: "server-key",
      userVisibleOnly: true,
    });
  });

  it("says so when the person blocks notifications", async () => {
    const browser = stubPushBrowser({ permission: "denied" });

    await expect(readHook().subscribe("server-key")).rejects.toThrow(
      "This browser blocks notifications",
    );
    expect(browser.subscribe).not.toHaveBeenCalled();
  });

  it("gives up an address made with an earlier server key", async () => {
    const browser = stubPushBrowser({ isSubscribed: true });
    browser.subscribe.mockRejectedValueOnce(new Error("Another key."));

    await expect(readHook().subscribe("new-key")).resolves.toMatchObject({
      endpoint: PUSH_ENDPOINT,
    });
    expect(browser.subscribe).toHaveBeenCalledTimes(2);
  });

  it("passes on any other failure of the push service", async () => {
    const browser = stubPushBrowser();
    browser.subscribe.mockRejectedValueOnce(new Error("Service down."));

    await expect(readHook().subscribe("server-key")).rejects.toThrow(
      "Service down.",
    );
  });

  it("gives its address up", async () => {
    const browser = stubPushBrowser({ isSubscribed: true });

    await readHook().unsubscribe();

    expect(browser.getEndpoint()).toBeNull();
  });

  describe("the service worker", () => {
    const showNotification = vi.fn();
    const openWindow = vi.fn();

    /** Runs the worker in this page, and sends it one event. */
    async function dispatch(type: string, detail: object): Promise<void> {
      const listeners = new Map<string, (event: object) => void>();

      vi.stubGlobal(
        "addEventListener",
        (name: string, listener: (event: object) => void) => {
          listeners.set(name, listener);
        },
      );
      vi.stubGlobal("registration", { showNotification });
      vi.stubGlobal("clients", { openWindow });
      vi.resetModules();

      const worker = "../../../../../../../../../public/service-worker.js";

      await import(/* @vite-ignore */ worker);

      listeners.get(type)?.({ waitUntil: vi.fn(), ...detail });
    }

    afterEach(() => {
      vi.unstubAllGlobals();
      vi.clearAllMocks();
    });

    it("shows the notification it is sent", async () => {
      await dispatch("push", {
        data: {
          json: () => ({
            notification: {
              actions: [{ action: "extend", navigate: "x", title: "Extend" }],
              body: "Until tomorrow.",
              navigate: "https://example.com/?notifications=open",
              tag: "range",
              title: "Ending soon",
            },
          }),
        },
      });

      expect(showNotification).toHaveBeenCalledWith("Ending soon", {
        actions: [{ action: "extend", title: "Extend" }],
        body: "Until tomorrow.",
        data: { navigate: "https://example.com/?notifications=open" },
        icon: "/icon-192.png",
        renotify: true,
        tag: "range",
      });
    });

    it("opens the page it names on this site", async () => {
      const close = vi.fn();

      await dispatch("notificationclick", {
        notification: {
          close,
          data: { navigate: "https://example.com/?notifications=open" },
        },
      });

      expect(close).toHaveBeenCalledWith();
      expect(openWindow).toHaveBeenCalledWith(
        new URL("/?notifications=open", globalThis.location.origin),
      );
    });
  });
});
