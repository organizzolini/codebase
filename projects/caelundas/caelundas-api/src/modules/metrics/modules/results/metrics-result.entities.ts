import { Field, ObjectType } from "@nestjs/graphql";

import { MetricValueEntity } from "./metric-value.entities";

// 🧬 Entities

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
