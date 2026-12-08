import type { GraphQLData } from "../../caelundas-api.types";
import type { CalendarEventEntity } from "./events.entities";

// 🏷️ Types

/** An event with what filters, groups and metrics read of it. */
export interface EventRecord extends GraphQLData<CalendarEventEntity> {
  /** The tags it carries and every tag above them. */
  allTagIds: ReadonlySet<string>;
  /** The tags put directly on it. */
  directTagIds: readonly string[];
  durationMinutes: number;
  end: Date;
  /** The local day it ends on, as YYYY-MM-DD. */
  endLocalDay: string;
  /** The hour it ends in, in its own zone. */
  endLocalHour: number;
  name: string;
  start: Date;
  /** Instant when it starts where it ends, else Duration. */
  temporality: "Duration" | "Instant";
}
