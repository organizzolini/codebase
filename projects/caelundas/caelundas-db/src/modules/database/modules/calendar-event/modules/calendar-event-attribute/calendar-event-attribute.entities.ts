import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";

import { Attribute } from "../../../attribute/attribute.entities";

import { CalendarEventLink } from "./calendar-event-link.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of the `calendar_event_attributes` join table: an event carrying an attribute.
 *
 * The key is the pair, so an event carries an attribute once; both sides cascade on delete. The primary key leads with the event; a second index leads with the attribute.
 */
@Entity({
  comment: "An attribute that a calendar event carries",
  name: "calendar_event_attributes",
})
@Index("calendar_event_attributes_attribute_id_calendar_event_id", [
  "attributeId",
  "calendarEventId",
])
export class CalendarEventAttribute extends CalendarEventLink {
  @JoinColumn({ name: "attribute_id" })
  @ManyToOne(() => Attribute, { onDelete: "CASCADE" })
  attribute?: Relation<Attribute>;

  /** The attribute the event carries. */
  @PrimaryColumn("uuid")
  attributeId!: string;
}
