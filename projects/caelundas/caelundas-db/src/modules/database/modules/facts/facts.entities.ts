import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  ViewColumn,
  ViewEntity,
} from "typeorm";

import { Filter } from "../facets/facets.entities";
import { Measure } from "../measures/measures.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of `calendar_event_facts`: one measure at one filter.
 *
 * The key is the pair. The value is in the measure's unit, an instant in epoch milliseconds. A zero has no row, nor has a measure that does not merge. A refresh writes only what changed.
 */
@Entity()
export class CalendarEventFact {
  @JoinColumn({ name: "filter_id" })
  @ManyToOne(() => Filter, { onDelete: "CASCADE" })
  filter?: Relation<Filter>;

  /** The filter measured. */
  @PrimaryColumn("uuid")
  filterId!: string;

  @JoinColumn({ name: "measure_id" })
  @ManyToOne(() => Measure, { onDelete: "RESTRICT" })
  measure?: Relation<Measure>;

  /** The measure taken. */
  @PrimaryColumn("uuid")
  measureId!: string;

  /** The measurement, in the unit of its measure. */
  @Column("double precision")
  measurement!: number;
}

/**
 * One row of the materialized view `calendar_event_tag_sets`: an event's tags as two sorted arrays, so a tag filter is one array test.
 *
 * `tag_ids` are the tags given directly and `ancestor_tag_ids` their proper ancestors. Every event has a row, with empty arrays when it carries no tag.
 */
@Index("calendar_event_tag_sets_calendar_event_id", ["calendarEventId"], {
  unique: true,
})
@Index("calendar_event_tag_sets_tag_ids", ["tagIds"], { type: "gin" })
@Index("calendar_event_tag_sets_ancestor_tag_ids", ["ancestorTagIds"], {
  type: "gin",
})
@ViewEntity({
  expression: `select
    e.id as calendar_event_id,
    coalesce(g.tag_ids, '{}'::uuid[]) as tag_ids,
    coalesce(a.ancestor_tag_ids, '{}'::uuid[]) as ancestor_tag_ids
from calendar_events as e
left join (
    select
        calendar_event_id,
        array_agg(tag_id order by tag_id) as tag_ids
    from calendar_event_tags
    group by calendar_event_id
) as g on e.id = g.calendar_event_id
left join (
    select
        et.calendar_event_id,
        array_agg(distinct c.ancestor_id order by c.ancestor_id) as ancestor_tag_ids
    from calendar_event_tags as et
    inner join tag_trees as c on et.tag_id = c.descendant_id and c.ancestor_id <> c.descendant_id
    group by et.calendar_event_id
) as a on e.id = a.calendar_event_id`,
  materialized: true,
  name: "calendar_event_tag_sets",
})
export class CalendarEventTagSet {
  /** Proper ancestors of the directly given tags, sorted; may overlap `tagIds`. */
  @ViewColumn()
  ancestorTagIds!: string[];

  /** The event. */
  @ViewColumn()
  calendarEventId!: string;

  /** Tags given directly, sorted. */
  @ViewColumn()
  tagIds!: string[];
}
