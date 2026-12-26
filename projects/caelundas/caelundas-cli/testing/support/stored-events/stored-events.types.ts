// 🏷️ Types
import type { Moment } from "moment-timezone";

/** A stored event as a test reads it: title and direct attributes. */
export interface StoredEvent {
  attributes: string[];
  summary: string;
}

/** The range and location of the stored events a test reads back. */
export interface StoredEventsRange {
  /** Exclusive end of the range. */
  end: Moment;
  latitude: number;
  longitude: number;
  /** Inclusive start of the range. */
  start: Moment;
}
