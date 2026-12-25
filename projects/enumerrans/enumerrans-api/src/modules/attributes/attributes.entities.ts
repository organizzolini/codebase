import { Field, Int, ObjectType } from "@nestjs/graphql";

import {
  Attribute,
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

/** An attribute, with its place in the tag graph and what it cites. */
@ObjectType("EnumerransAttribute")
export class EnumerransAttributeEntity extends Attribute {
  @Field(() => [EnumerransBucketEntity], {
    description:
      "A bucket set's values that hold numbers, in order; null for a tag or a field.",
    nullable: true,
  })
  buckets?: EnumerransBucketEntity[] | null;

  @Field(() => [String], {
    description: "The slugs of the other tags it is under, beside `parent`.",
  })
  furtherParents!: string[];

  @Field(() => Boolean, { description: "Whether a filter may pick the tag." })
  override isFilterable = false;

  @Field(() => Boolean, {
    description: "Whether it is a tag, not a bucket set or a field.",
  })
  isTag!: boolean;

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

/** An OEIS sequence a tag, bucket set or field cites. */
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
    description: "Every tag by rank, then the bucket sets and the fields.",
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
