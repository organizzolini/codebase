import { Field, Int, ObjectType } from "@nestjs/graphql";

import {
  Attribute,
  AttributeGroupingStep,
  AttributeMetric,
  Attributes,
} from "@codebase/interface/attributes";

// 🧬 Entities

/** One value of a bucket set that holds numbers. */
@ObjectType("EnumerransBucket")
export class EnumerransBucketEntity {
  @Field(() => String)
  name!: string;

  @Field(() => String, { description: "The slug a filter picks it by." })
  slug!: string;
}

/** A bucket set a number attribute groups by. */
@ObjectType("EnumerransGroupingStep")
export class EnumerransGroupingStepEntity extends AttributeGroupingStep {
  @Field(() => [EnumerransBucketEntity], {
    description: "Its values that hold numbers, in order.",
  })
  buckets!: EnumerransBucketEntity[];

  @Field(() => String, { description: "What it means." })
  note!: string;
}

/** A root, an attribute or a value, with what it cites. */
@ObjectType("EnumerransAttribute")
export class EnumerransAttributeEntity extends Attribute {
  @Field(() => [EnumerransGroupingStepEntity], {
    description: "The bucket sets a number attribute groups by.",
    nullable: true,
  })
  override groupingSteps?: EnumerransGroupingStepEntity[] | null = null;

  @Field(() => [String], { description: "The OEIS sequences it cites." })
  oeis!: string[];
}

/** A total over a set of numbers. */
@ObjectType("EnumerransMeasure")
export class EnumerransMeasureEntity {
  @Field(() => String)
  icon!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => Int)
  rank!: number;

  @Field(() => String)
  slug!: string;

  @Field(() => String)
  unit!: string;
}

/** A metric, with its unit and menu rank. */
@ObjectType("EnumerransMetric")
export class EnumerransMetricEntity extends AttributeMetric {
  @Field(() => Int)
  rank!: number;

  @Field(() => String)
  unit!: string;
}

/** An OEIS sequence an attribute or value cites. */
@ObjectType("EnumerransOeis")
export class EnumerransOeisEntity {
  @Field(() => String, { description: "Its A-number." })
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => Int)
  rank!: number;
}

/** Everything a query can name, with its measures and sequences. */
@ObjectType("EnumerransAttributes")
export class EnumerransAttributesEntity extends Attributes {
  @Field(() => [EnumerransAttributeEntity], {
    description: "Every root, then every attribute, then every value.",
  })
  override attributes: EnumerransAttributeEntity[] = [];

  @Field(() => [EnumerransMeasureEntity])
  measures!: EnumerransMeasureEntity[];

  @Field(() => [EnumerransMetricEntity], {
    description: "The metrics a query may ask for, in menu order.",
  })
  override metrics: EnumerransMetricEntity[] = [];

  @Field(() => [EnumerransOeisEntity])
  oeis!: EnumerransOeisEntity[];
}
