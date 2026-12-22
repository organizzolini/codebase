import type { EventRecord } from "../../events.types";

// 🏷️ Types

/** One event as the database answers, its tag ids beside it. */
export interface EventRow {
  end: Date;
  endLocalDay: string;
  endLocalHour: number;
  id: string;
  name: string;
  note: string;
  start: Date;
  /** The start to the microsecond, which a Date drops, to read on from. */
  startCursor: string;
  startLocalDay: string;
  startLocalHour: number;
  /** Null when the event carries no tag. */
  tagIds: null | string[];
  timezone: string;
}

/** What an event reads of its tags, shared by every event carrying the same ones. */
export type EventTagSet = Pick<
  EventRecord,
  "allTagIds" | "directTagIds" | "tags"
>;
