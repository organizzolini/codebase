import { Field, ObjectType } from "@nestjs/graphql";

import { MeasureEntity } from "./measure.entities";
import { MetricEntity } from "./metric.entities";

// 🧬 Entities

/**
 * The measures and the metrics a query may name.
 */
@ObjectType("MetricCatalog")
export class MetricCatalogEntity {
  @Field(() => [MeasureEntity], {
    description: "Every measure, by slug.",
  })
  measures!: MeasureEntity[];

  @Field(() => [MetricEntity], {
    description: "Every metric, in the picker's order.",
  })
  metrics!: MetricEntity[];
}
