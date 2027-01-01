import type { NotificationMoment } from "../../notifications.entities";
import type { NotificationQuery } from "../notification-query/notification-query.types";
import type { PushSubscription } from "@codebase/caelundas-db";

// 🏷️ Types

/** A subscription taken to be sent its moments since an instant. */
export interface ClaimedSubscription extends StoredSubscription {
  id: string;
  since: Date;
}

/** A stored subscription, its query typed as it was checked. */
export interface StoredSubscription
  extends
    NotificationQuery,
    Pick<
      PushSubscription,
      | "authenticationSecret"
      | "endpoint"
      | "firstDay"
      | "lastDay"
      | "link"
      | "publicKey"
      | "summaryTime"
      | "summaryZone"
    > {
  moments: NotificationMoment[];
}
