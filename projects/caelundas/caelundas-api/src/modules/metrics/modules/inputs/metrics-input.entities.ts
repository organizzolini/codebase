import { Field, ID, InputType } from "@nestjs/graphql";

import { EventFilterGroupInputEntity } from "../../../filtering/modules/rules/event-filter.entities";

// 📥 Inputs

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
