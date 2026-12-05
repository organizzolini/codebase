import { Field, ID, InputType } from "@nestjs/graphql";

import { PeriodInput } from "../../../events/events.inputs";
import { EventFilterGroupEntity } from "../../../filtering/modules/rules/event-filter.entities";
import { EventGroupLevelEntity } from "../../../grouping/event-group-level.entities";

// 📥 Inputs

/**
 * What to measure: the events that meet a filter, whose date rule is the
 * period, grouped, and the metrics to compute for each group.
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

  @Field(() => EventFilterGroupEntity, {
    description:
      "Keeps only the events that meet this nested AND/OR filter, whose top-level date rule is the period measured.",
    nullable: true,
  })
  filter?: EventFilterGroupEntity | null;

  @Field(() => [EventGroupLevelEntity], {
    description:
      "The levels to group by, outermost first, as the events query reads them; each group holds its subgroups, one per level.",
    nullable: true,
  })
  grouping?: EventGroupLevelEntity[] | null;

  @Field(() => [String], {
    description:
      "The slugs of the metrics to compute for the whole set and each group, as the metricCatalog query lists them, such as duration.",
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
 * Deprecated: the metrics input with its period apart from the filter.
 */
@InputType("EventMetricsInput")
export class EventMetricsInputEntity extends MetricsInputEntity {
  @Field(() => PeriodInput, {
    description:
      "The events that overlap this period are measured; the date rule of filter replaces it.",
  })
  period!: PeriodInput;
}
