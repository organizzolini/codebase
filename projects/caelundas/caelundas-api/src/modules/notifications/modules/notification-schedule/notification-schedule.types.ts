import type {
  EventMoment,
  OngoingEvent,
} from "../notification-query/notification-query.types";
import type { ClaimedSubscription } from "../push-subscriptions/push-subscriptions.types";

// 🏷️ Types

/** Claimed subscriptions that one read answers, at least one. */
export type ClaimedGroup = [ClaimedSubscription, ...ClaimedSubscription[]];

/** What a group's query has to tell in a window. */
export interface DueEvents {
  moments: readonly EventMoment[];
  ongoing: readonly OngoingEvent[];
  /** When its daily summary is due, if it is. */
  summaryAt: Date | null;
}
