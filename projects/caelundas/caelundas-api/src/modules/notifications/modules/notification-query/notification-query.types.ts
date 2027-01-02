import type { NotificationMoment } from "../../notifications.entities";
import type { FilteringInput, GraphQLData } from "@codebase/interface";
import type { readLinkFiltering } from "@codebase/presentation/query-language";

// 🏷️ Types

/** One moment of an event someone asked to hear of. */
export interface EventMoment {
  instant: Date;
  moment: NotificationMoment;
  name: string;
}

/** A link's filter, and the days it binds its query to. */
export interface LinkedQuery
  extends NotificationRange, Pick<NotificationQuery, "filtering"> {}

/** A node of the filter a link holds. */
export type LinkNode = NonNullable<
  ReturnType<typeof readLinkFiltering>
>["root"];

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
