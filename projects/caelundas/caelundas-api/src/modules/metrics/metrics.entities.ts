import { Field, Float, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * One metric's value, and what it was in the previous days.
 */
@ObjectType("MetricValue")
export class MetricValueEntity {
  @Field(() => String, { description: "The slug of the metric this is." })
  metric!: string;

  @Field(() => Float, {
    description:
      "Its value over the previous days when populated by comparison; otherwise null.",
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
