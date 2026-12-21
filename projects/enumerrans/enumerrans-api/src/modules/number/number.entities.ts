import { Field, Float, Int, ObjectType } from "@nestjs/graphql";

import { NumberFieldEntity } from "../numbers/numbers.entities";

// 🧬 Entities

/** An aliquot or quasi-aliquot sequence, and how it ended. */
@ObjectType("NumberSequence")
export class SequenceEntity {
  @Field(() => String, {
    description:
      "repeat, missing (no stored next term) or beyond-range (a term past the stored numbers).",
  })
  ending!: string;

  @Field(() => String, { description: "aliquot or quasi-aliquot." })
  kind!: string;

  @Field(() => [Float], {
    description:
      "The terms, from the number; a term beyond the range may exceed an Int.",
  })
  terms!: number[];
}

/** Everything one number's page shows. */
@ObjectType("NumberPage")
export class NumberPageEntity {
  @Field(() => [Int], {
    description: "Every divisor, from 1 to the number itself.",
  })
  divisors!: number[];

  @Field(() => [NumberFieldEntity])
  fields!: NumberFieldEntity[];

  @Field(() => [Int], {
    description: "The other members of its aliquot cycle, when it is in one.",
  })
  partners!: number[];

  @Field(() => [SequenceEntity], {
    description: "The aliquot and quasi-aliquot sequences.",
  })
  sequences!: SequenceEntity[];

  @Field(() => [String], { description: "The slugs of the tags it carries." })
  tags!: string[];

  @Field(() => Int)
  value!: number;
}
