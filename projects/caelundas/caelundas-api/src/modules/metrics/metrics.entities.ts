import { Field, Float, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * One selected name's value over a group.
 */
@ObjectType("MetricValue")
export class MetricValueEntity {
  @Field(() => String, {
    description: "The selected name: a metric slug, column or attribute key.",
  })
  field!: string;

  @Field(() => Float, {
    description:
      "Its value; null when undefined, such as the median of nothing.",
    nullable: true,
  })
  value!: null | number;
}
