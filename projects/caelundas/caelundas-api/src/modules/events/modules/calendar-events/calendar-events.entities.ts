import { Field, ObjectType } from "@nestjs/graphql";

import { Numbered } from "@codebase/interface";

import { MetricValueEntity } from "../../../metrics/metrics.entities";
import { EventPageEntity } from "../pagination/event-page.entities";

import { TIMEZONE_DESCRIPTION } from "./calendar-events.constants";

// 🧬 Entities

/**
 * A group's key at one grouping level.
 */
@ObjectType("CalendarGroupLevel", {
  description: "A group's key and label at one grouping level.",
})
export class CalendarGroupLevelEntity {
  @Field(() => String, {
    description:
      "The level's attribute or time key; null for the Other group of unmatched events.",
    nullable: true,
  })
  key!: null | string;

  @Field(() => String, {
    description: "The level's display label, or Other for unmatched events.",
  })
  label!: string;
}

/**
 * One group returned by calendarEvents, with its measured values.
 */
@ObjectType("CalendarGroup", {
  description:
    "One combination of a key per grouping level, with its measured values.",
})
export class CalendarGroupEntity {
  @Field(() => [CalendarGroupLevelEntity], {
    description:
      "A key and label per grouping level, in order; empty for the whole filtered set.",
  })
  levels!: CalendarGroupLevelEntity[];

  @Field(() => [MetricValueEntity], {
    description:
      "A value per selected name, in order: a metric's value, or a column's or attribute's distinct count.",
  })
  values!: MetricValueEntity[];
}

/**
 * One page of calendar groups, with page counts.
 */
@ObjectType("CalendarGroupPage", {
  description: "One page of calendar groups.",
})
export class CalendarGroupPageEntity extends Numbered(CalendarGroupEntity) {}

/**
 * Answer of the calendarEvents query: New York's zone, and either a page of
 * groups or a page of events.
 */
@ObjectType("CalendarEventsResult", {
  description:
    "Filtered calendar events result: its time zone, and either a groupPage or an eventPage.",
})
export class CalendarEventsResultEntity {
  @Field(() => EventPageEntity, {
    description:
      "One page of filtered events when nothing is grouped or measured; else null.",
    nullable: true,
  })
  eventPage?: EventPageEntity | null;

  @Field(() => CalendarGroupPageEntity, {
    description:
      "One page of groups when grouped, or the whole set as one group when only metrics are selected.",
    nullable: true,
  })
  groupPage?: CalendarGroupPageEntity | null;

  @Field(() => String, { description: TIMEZONE_DESCRIPTION })
  timezone!: string;
}
