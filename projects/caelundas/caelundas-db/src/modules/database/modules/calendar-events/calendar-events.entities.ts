import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
} from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Attribute } from "../facets/facets.entities";

import {
  COORDINATE_PRECISION,
  COORDINATE_SCALE,
} from "./calendar-events.constants";
import {
  createCoordinateTransformer,
  createLocalDayTransformer,
  createMomentTransformer,
} from "./calendar-events.utilities";

import type { CalendarEdge } from "./calendar-events.types";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of the `calendar_events` table: a single astronomical event as detected for one observer location, upserted on its natural key.
 */
@Entity()
@Index("calendar_events_start_end", ["start", "end"])
@Index("calendar_events_end", ["end"])
@Index("calendar_events_start_local_day", ["startLocalDay"])
@Index("calendar_events_location_start", ["latitude", "longitude", "start"])
@Unique("calendar_events_natural_key", [
  "name",
  "start",
  "end",
  "latitude",
  "longitude",
])
export class CalendarEvent extends PostgresqlUpdatableEntity {
  /** When it ends: `Infinity` when the span runs past the ephemeris data. */
  @Column("timestamptz", { transformer: createMomentTransformer() })
  end!: CalendarEdge;

  /** The local day it ends, computed by the database. */
  @Column({
    asExpression: `("end" AT TIME ZONE timezone)::date`,
    generatedType: "STORED",
    insert: false,
    transformer: createLocalDayTransformer(),
    type: "date",
    update: false,
  })
  endLocalDay!: string;

  @Column("numeric", {
    precision: COORDINATE_PRECISION,
    scale: COORDINATE_SCALE,
    transformer: createCoordinateTransformer(),
  })
  latitude!: string;

  @Column("numeric", {
    precision: COORDINATE_PRECISION,
    scale: COORDINATE_SCALE,
    transformer: createCoordinateTransformer(),
  })
  longitude!: string;

  /** What happened, such as `Mars Retrograde`; part of the natural key. */
  @Column("text")
  name!: string;

  /** A sentence or so of detail about it. */
  @Column("text")
  note!: string;

  /** When it starts: `-Infinity` when the span begins before the ephemeris data. */
  @Column("timestamptz", { transformer: createMomentTransformer() })
  start!: CalendarEdge;

  /** The local day it starts, computed by the database. */
  @Column({
    asExpression: `("start" AT TIME ZONE timezone)::date`,
    generatedType: "STORED",
    insert: false,
    transformer: createLocalDayTransformer(),
    type: "date",
    update: false,
  })
  startLocalDay!: string;

  /** Its local start hour, computed; null for an open start. */
  @Column({
    asExpression: `EXTRACT(HOUR FROM "start" AT TIME ZONE timezone)::smallint`,
    generatedType: "STORED",
    insert: false,
    nullable: true,
    type: "smallint",
    update: false,
  })
  startLocalHour!: null | number;

  @Column("text")
  timezone!: string;
}

/**
 * The event side of a link from a calendar event, apart so its column leads the subclass's primary key.
 */
abstract class CalendarEventLink {
  @JoinColumn({ name: "calendar_event_id" })
  @ManyToOne(() => CalendarEvent, { onDelete: "CASCADE" })
  calendarEvent?: Relation<CalendarEvent>;

  /** The event that carries the attribute. */
  @PrimaryColumn("uuid")
  calendarEventId!: string;
}

/**
 * One row of the `calendar_event_attributes` join table: an event carrying an attribute.
 *
 * The key is the pair, so an event carries an attribute once; both sides cascade on delete. The primary key leads with the event; a second index leads with the attribute.
 */
@Entity()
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
