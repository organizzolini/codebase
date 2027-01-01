import type { NotificationMoment } from "../../notifications.entities";
import type { FilteringInput, GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** One moment of an event someone asked to hear of. */
export interface EventMoment {
  instant: Date;
  moment: NotificationMoment;
  name: string;
}

/** What a browser asks to be notified of. */
export interface NotificationQuery {
  filtering: GraphQLData<FilteringInput>;
  moments: readonly NotificationMoment[];
}

/** The days a query is bound to, as `YYYY-MM-DD`; null for an open end. */
export interface NotificationRange {
  firstDay: null | string;
  lastDay: null | string;
}

/** The instants after `from`, up to `to`. */
export interface NotificationWindow {
  from: Date;
  to: Date;
}

/** A lasting event going on, either edge infinite when unknown. */
export interface OngoingEvent {
  name: string;
  since: Date | number;
  until: Date | number;
}
