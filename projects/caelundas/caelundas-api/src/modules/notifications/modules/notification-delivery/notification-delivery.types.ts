import type { PushSubscription } from "@codebase/caelundas-db";

// 🏷️ Types

/** The browser a push goes to, and the keys that encrypt it. */
export type Browser = Pick<
  PushSubscription,
  "authenticationSecret" | "endpoint" | "publicKey"
>;

/**
 * What became of a push: `gone` when its browser unsubscribed, `later` when it
 * is worth another try, `refused` when it is not.
 */
export type Delivery = "gone" | "later" | "refused" | "sent";
