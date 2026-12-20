import { Field, ObjectType } from "@nestjs/graphql";

import { Numbered } from "@codebase/interface";

import { EventPageEntity } from "../events/modules/pagination/event-page.entities";
import { MetricValueEntity } from "../metrics/metrics.entities";

// 🧬 Entities

/**
 * One first-level group returned by calendarEvents, with its measured values.
 */
@ObjectType("CalendarGroup", {
  description:
    "One first-level group of calendar events, carrying its key, label and measured values.",
})
export class CalendarGroupEntity {
  @Field(() => String, {
    description:
      "The group's tag or time key; null for the Other group of unmatched events.",
    nullable: true,
  })
  key!: null | string;

  @Field(() => String, {
    description: "The group's display label, or Other for unmatched events.",
  })
  label!: string;

  @Field(() => [MetricValueEntity], {
    description:
      "Selected metric values over the group's events, followed by selected column and tag distinct counts.",
  })
  values!: MetricValueEntity[];
}

/**
 * One page of first-level calendar groups, with page counts.
 */
@ObjectType("CalendarGroupPage", {
  description: "One page of first-level calendar groups.",
})
export class CalendarGroupPageEntity extends Numbered(CalendarGroupEntity) {}

/**
 * Answer of the calendarEvents query: dataset zone, whole-set metric values,
 * and either a page of first-level groups or a page of events.
 */
@ObjectType("CalendarEventsResult", {
  description:
    "Filtered calendar events result: dataset timezone, whole-set metric values, and either a groupPage or an eventPage.",
})
export class CalendarEventsResultEntity {
  @Field(() => EventPageEntity, {
    description:
      "One page of filtered events when grouping is empty; null when grouped.",
    nullable: true,
  })
  eventPage?: EventPageEntity | null;

  @Field(() => CalendarGroupPageEntity, {
    description:
      "One page of first-level groups when grouping is non-empty; null when ungrouped.",
    nullable: true,
  })
  groupPage?: CalendarGroupPageEntity | null;

  @Field(() => String, {
    description:
      "The dataset's IANA time zone, or UTC when the dataset holds no events.",
  })
  timezone!: string;

  @Field(() => [MetricValueEntity], {
    description:
      "Selected metric values over the whole filtered set, in requested order.",
  })
  values!: MetricValueEntity[];
}
