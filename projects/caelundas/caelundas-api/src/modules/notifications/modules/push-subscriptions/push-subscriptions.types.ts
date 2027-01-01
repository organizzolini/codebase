import type { NotificationMoment } from "../../notifications.entities";
import type { PushSubscription } from "@codebase/caelundas-db";

// 🏷️ Types

/** A subscription taken to be sent its moments since an instant. */
export interface ClaimedSubscription extends StoredSubscription {
  id: string;
  since: Date;
}

/** A stored subscription, its moments typed as they were checked. */
export interface StoredSubscription extends Pick<
  PushSubscription,
  | "authenticationSecret"
  | "endpoint"
  | "link"
  | "publicKey"
  | "summaryTime"
  | "summaryZone"
> {
  moments: NotificationMoment[];
}
