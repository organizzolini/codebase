import type { ClaimedSubscription } from "../push-subscriptions/push-subscriptions.types";

// 🏷️ Types

/** Claimed subscriptions that one read answers, at least one. */
export type ClaimedGroup = [ClaimedSubscription, ...ClaimedSubscription[]];
