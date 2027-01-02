// 🏷️ Types

/** A browser's address at its push service, and its keys. */
export interface PushAddress {
  authenticationSecret: string;
  endpoint: string;
  publicKey: string;
}

/**
 * Whether a browser takes notifications now, once installed, or never.
 */
export type PushSupport = "install" | "none" | "ready";

/**
 * The browser's own side of notifications.
 */
export interface UsePushBrowserResult {
  /** Whether its address, if any, was made with a server key. */
  isSignedWith: (serverKey: null | string) => Promise<boolean>;
  /** The address this browser was given, if it has one. */
  readEndpoint: () => Promise<null | string>;
  /** Asks the person's permission, and the push service for an address. */
  subscribe: (serverKey: string) => Promise<PushAddress>;
  support: PushSupport;
  /** Gives the address up, so nothing can reach it. */
  unsubscribe: () => Promise<void>;
}
