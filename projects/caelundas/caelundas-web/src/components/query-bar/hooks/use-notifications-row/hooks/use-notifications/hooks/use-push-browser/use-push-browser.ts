import type {
  PushAddress,
  PushSupport,
  UsePushBrowserResult,
} from "./use-push-browser.types";

// 🧩 Hook

/**
 * Reads and changes this browser's push subscription, which the browser alone keeps.
 */
export function usePushBrowser(): UsePushBrowserResult {
  // 🪝 Hooks

  // 🏗 Setup
  const support = readSupport();

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isSignedWith, readEndpoint, subscribe, support, unsubscribe };
}

// 🔏 Private Functions

/** The browser's subscription, if its service worker has one. */
async function findSubscription(): Promise<null | PushSubscription> {
  if (readSupport() !== "ready") return null;

  const registration = await navigator.serviceWorker.getRegistration();

  return (await registration?.pushManager.getSubscription()) ?? null;
}

/** Whether the address, if any, was made with a server key, as far as the browser tells. */
async function isSignedWith(serverKey: null | string): Promise<boolean> {
  const subscription = await findSubscription();
  const key = subscription?.options.applicationServerKey;

  if (!key) return true;

  const written = btoa(String.fromCodePoint(...new Uint8Array(key)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");

  return written === serverKey;
}

/** The address this browser was given, if it has one. */
async function readEndpoint(): Promise<null | string> {
  const subscription = await findSubscription();

  return subscription?.endpoint ?? null;
}

/** Whether this browser takes notifications. */
function readSupport(): PushSupport {
  if ("serviceWorker" in navigator && "PushManager" in globalThis) {
    return "ready";
  }

  // Only an iPhone or iPad tells this, and only its Home Screen apps are notified.
  return "standalone" in navigator && navigator.standalone === false
    ? "install"
    : "none";
}

/** Asks the push service for an address, in place of one made with an earlier server key. */
async function requestAddress(serverKey: string): Promise<PushSubscription> {
  const { pushManager } = await navigator.serviceWorker.ready;
  const options = { applicationServerKey: serverKey, userVisibleOnly: true };

  try {
    return await pushManager.subscribe(options);
  } catch (error) {
    const earlier = await pushManager.getSubscription();

    if (earlier === null) throw error;

    await earlier.unsubscribe();

    return pushManager.subscribe(options);
  }
}

/** Asks the person's permission, and the push service for an address. */
async function subscribe(serverKey: string): Promise<PushAddress> {
  // Asked first, as Safari takes the question only straight from a press.
  if ((await Notification.requestPermission()) !== "granted") {
    throw new Error(
      "This browser blocks notifications from this site. Allow them in its site settings, then try again.",
    );
  }

  await navigator.serviceWorker.register("/service-worker.js");

  const subscription = await requestAddress(serverKey);
  const { keys } = subscription.toJSON();

  return {
    authenticationSecret: keys?.["auth"] ?? "",
    endpoint: subscription.endpoint,
    publicKey: keys?.["p256dh"] ?? "",
  };
}

/** Gives the address up, so nothing can reach it. */
async function unsubscribe(): Promise<void> {
  const subscription = await findSubscription();

  await subscription?.unsubscribe();
}
