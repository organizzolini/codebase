import { JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";

import { CalendarEvent } from "../../calendar-event.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * The event side of a link from a calendar event, apart so its column leads the subclass's primary key.
 */
export abstract class CalendarEventLink {
  @JoinColumn({ name: "calendar_event_id" })
  @ManyToOne(() => CalendarEvent, { onDelete: "CASCADE" })
  calendarEvent?: Relation<CalendarEvent>;

  /** The event that carries the attribute. */
  @PrimaryColumn("uuid")
  calendarEventId!: string;
}
