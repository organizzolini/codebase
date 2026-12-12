import { Field, ID, InputType } from "@nestjs/graphql";

import { EventFilterGroupInputEntity } from "../../../filtering/modules/rules/event-filter.entities";
import { EventGroupLevelEntity } from "../../../grouping/event-group-level.entities";

// 📥 Inputs

/**
 * What to measure: the events that meet a filter, whose date rule names the
 * days, grouped, and the metrics to compute for each group.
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
