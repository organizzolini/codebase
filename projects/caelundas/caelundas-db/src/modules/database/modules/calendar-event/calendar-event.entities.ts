import { Column, Entity, Index, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import {
  COORDINATE_PRECISION,
  COORDINATE_SCALE,
} from "./calendar-event.constants";
import {
  createCoordinateTransformer,
  createLocalDayTransformer,
  createMomentTransformer,
} from "./calendar-event.utilities";

import type { CalendarEdge } from "./calendar-event.types";

// 🧬 Entities

/**
 * One row of the `calendar_events` table: a single astronomical event as detected for one observer location, upserted on its natural key.
 */
@Entity({
  comment: "An astronomical event detected for one observer location",
  name: "calendar_events",
})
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
