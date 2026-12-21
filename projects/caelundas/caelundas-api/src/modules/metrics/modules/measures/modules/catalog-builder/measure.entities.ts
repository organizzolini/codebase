import { Field, ObjectType } from "@nestjs/graphql";

import { MetricUnit } from "./metric-unit.entities";

// 🧬 Entities

/**
 * A thing measured about a group of events.
 */
@ObjectType("Measure")
export class MeasureEntity {
  @Field(() => String, { description: "Its lucide icon slug." })
  icon!: string;

  @Field(() => String, { description: "What it is called." })
  name!: string;

  @Field(() => String, { description: "What it measures, in a sentence." })
  note!: string;

  @Field(() => String, {
    description: "Its name as a URL slug, which names it everywhere.",
  })
  slug!: string;

  @Field(() => MetricUnit, { description: "What it is measured in." })
  unit!: MetricUnit;
}
