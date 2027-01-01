import { onTestFinished, vi } from "vitest";

/** The address the fake push service gives. */
export const PUSH_ENDPOINT = "https://fcm.googleapis.com/fcm/send/test";

/** What a test reads back of a browser that takes notifications. */
export interface PushBrowser {
  /** The address the browser holds now, if any. */
  getEndpoint: () => null | string;
  subscribe: ReturnType<typeof vi.fn>;
}

/**
 * Gives jsdom a push service until the test ends, by default subscribed to nothing and with permission granted.
 */
export function stubPushBrowser({
  isSubscribed = false,
  permission = "granted",
  serverKey,
}: Readonly<{
  isSubscribed?: boolean;
  permission?: NotificationPermission;
  /** The server key of the address, in base64, where the browser tells it. */
  serverKey?: string;
}> = {}): PushBrowser {
  let held = isSubscribed;
  const subscription = {
    endpoint: PUSH_ENDPOINT,
    options: {
      applicationServerKey:
        serverKey === undefined
          ? null
          : Uint8Array.from(
              atob(serverKey),
              (character) => character.codePointAt(0) ?? 0,
            ).buffer,
    },
    toJSON: () => ({
      endpoint: PUSH_ENDPOINT,
      keys: { auth: "auth-key", p256dh: "public-key" },
    }),
    unsubscribe: vi.fn(async () => {
      await Promise.resolve();
      held = false;

      return true;
    }),
  };
  const subscribe = vi.fn(async () => {
    await Promise.resolve();
    held = true;

    return subscription;
  });
  const registration = {
    pushManager: {
      getSubscription: vi.fn(async () => {
        await Promise.resolve();

        return held ? subscription : null;
      }),
      subscribe,
    },
  };

  vi.stubGlobal("PushManager", vi.fn());
  vi.stubGlobal("Notification", {
    requestPermission: vi.fn().mockResolvedValue(permission),
  });
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: {
      getRegistration: vi.fn().mockResolvedValue(registration),
      ready: Promise.resolve(registration),
      register: vi.fn().mockResolvedValue(registration),
    },
  });
  onTestFinished(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, "serviceWorker");
  });

  return { getEndpoint: () => (held ? PUSH_ENDPOINT : null), subscribe };
}
