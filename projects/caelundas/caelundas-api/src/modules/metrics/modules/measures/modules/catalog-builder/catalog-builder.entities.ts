import { Field, ObjectType, registerEnumType } from "@nestjs/graphql";

// 🧬 Entities

/** What a measure or a metric is measured in. */
export const MetricUnit = {
  COUNT: "count",
  DURATION: "duration",
  INSTANT: "instant",
  NONE: "none",
} as const;

/** One unit of {@link MetricUnit}. */
export type MetricUnit = (typeof MetricUnit)[keyof typeof MetricUnit];

registerEnumType(MetricUnit, {
  description:
    "What a value is measured in: a COUNT of events, a DURATION in minutes, an INSTANT in epoch milliseconds, or NONE, a ratio such as a percent from 0 to 100.",
  name: "MetricUnit",
});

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

/**
 * A number the interface shows for a group of events.
 */
@ObjectType("Metric")
export class MetricEntity {
  @Field(() => Boolean, {
    description:
      "Whether a group's value is the sum of its subgroups': its expression is one measure that sums.",
  })
  additive!: boolean;

  @Field(() => String, { description: "Its lucide icon slug." })
  icon!: string;

  @Field(() => [String], {
    description:
      "The slugs of the measures it reads, through any metric it reads.",
  })
  measures!: string[];

  @Field(() => String, { description: "What it is called." })
  name!: string;

  @Field(() => String, { description: "What it shows, in a sentence." })
  note!: string;

  @Field(() => String, {
    description: "Its name as a URL slug, which names it in a query.",
  })
  slug!: string;

  @Field(() => MetricUnit, { description: "What it is measured in." })
  unit!: MetricUnit;
}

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
