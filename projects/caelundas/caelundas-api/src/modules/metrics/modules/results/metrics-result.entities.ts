import { Field, ObjectType } from "@nestjs/graphql";

import { MetricGroupEntity } from "./metric-group.entities";
import { MetricValueEntity } from "./metric-value.entities";

// 🧬 Entities

/**
 * The metrics over every matching event and over each group.
 */
@ObjectType("MetricsResult")
export class MetricsResultEntity {
  @Field(() => [MetricGroupEntity], {
    description:
      "The top-level groups with their subgroups nested through every level; a group present only in the previous period comes back with empty values and its previous set.",
  })
  groups!: MetricGroupEntity[];

  @Field(() => String, {
    description: "The zone the dataset's events were computed in.",
  })
  timezone!: string;

  @Field(() => [MetricValueEntity], {
    description: "The metrics over the whole filtered set.",
  })
  total!: MetricValueEntity[];
}
