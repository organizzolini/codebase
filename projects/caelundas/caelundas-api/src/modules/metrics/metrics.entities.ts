import { Field, Float, ID, InputType, Int, ObjectType } from "@nestjs/graphql";

import { EventFilterGroupInputEntity } from "../events/modules/filtering/modules/filterable/event-filter.entities";

// 📥 Inputs

/**
 * One metric's value, and what it was in the previous days.
 */
@ObjectType("MetricValue")
export class MetricValueEntity {
  @Field(() => String, { description: "The slug of the metric this is." })
  metric!: string;

  @Field(() => Float, {
    description:
      "Its value over the previous days; null unless compareToPrevious is set.",
    nullable: true,
  })
  previous!: null | number;

  @Field(() => Float, {
    description:
      "Its value over the days; null when undefined, such as the median of nothing.",
    nullable: true,
  })
  value!: null | number;
}

// 🧬 Entities

/**
 * One group's metrics, as a group of a page carries its previews.
 */
@ObjectType("MetricGroup")
export class MetricGroupEntity {
  @Field(() => ID, {
    description:
      "Identifies the group in the whole tree, as the table's group id does: its parent's id, then the level and key.",
  })
  id!: string;

  @Field(() => Boolean, {
    description:
      "Whether the group is one of the child tags the API adds beneath a group the grouping does not split: it has no level of the grouping, and its own children are not loaded.",
  })
  isPreview!: boolean;

  @Field(() => String, {
    description:
      "Identifies the group within its level as an event's group key does; null for the group of events with no key.",
    nullable: true,
  })
  key!: null | string;

  @Field(() => String, {
    description:
      "A tag's name, a derived value as text, or No followed by the field for the group with no key.",
  })
  label!: string;

  @Field(() => Int, {
    description:
      "The index of the grouping level the group is at; a preview child's is its parent's plus one.",
  })
  level!: number;

  @Field(() => String, {
    description: "A tag's names from its root down, joined by ' / '.",
    nullable: true,
  })
  path!: null | string;

  @Field(() => String, {
    description:
      "What sorts the group among its siblings; null for the group with no key.",
    nullable: true,
  })
  rank!: null | string;

  @Field(() => [MetricValueEntity], {
    description: "The metrics asked for, in the order asked.",
  })
  values!: MetricValueEntity[];
}

/**
 * What to measure: the events that meet a filter, whose date rule names the
 * days, and the metrics to compute over them.
 */
@InputType("MetricsInput")
export class MetricsInputEntity {
  @Field(() => Boolean, {
    defaultValue: false,
    description:
      "Also computes every metric over the days of equal length right before the date rule's, to set as each value's previous.",
    nullable: true,
  })
  compareToPrevious?: boolean | null;

  @Field(() => EventFilterGroupInputEntity, {
    description:
      "Keeps only the events that meet this nested AND/OR filter, whose top-level date rule names the days measured.",
    nullable: true,
  })
  filter?: EventFilterGroupInputEntity | null;

  @Field(() => [String], {
    description:
      "The slugs of the metrics to compute, as the metricCatalog query lists them, such as duration.",
  })
  metrics!: string[];

  @Field(() => ID, {
    description:
      "Restricts the unique-tags metric to the tags beneath this tag, which itself is not counted.",
    nullable: true,
  })
  tagRoot?: null | string;
}

/**
 * The metrics over every matching event.
 */
@ObjectType("MetricsResult")
export class MetricsResultEntity {
  @Field(() => String, {
    description: "The zone the dataset's events were computed in.",
  })
  timezone!: string;

  @Field(() => [MetricValueEntity], {
    description: "The metrics over the whole filtered set.",
  })
  total!: MetricValueEntity[];
}
