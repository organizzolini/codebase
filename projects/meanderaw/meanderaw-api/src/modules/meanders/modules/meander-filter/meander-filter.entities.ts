import { Field, InputType, registerEnumType } from "@nestjs/graphql";

import { MeanderFilterOperator } from "../meander-filter-plan/meander-filter-plan.constants";

import type { MeanderFilterOperator as MeanderFilterOperatorValue } from "../meander-filter-plan/meander-filter-plan.types";

// 🧬 Entities

registerEnumType(MeanderFilterOperator, {
  description: "How a rule compares; a missing value reads as 0 or false.",
  name: "MeanderFilterOperator",
});

/** One condition of a filter: a field, an operator and what it compares with. */
@InputType({ description: "A field, an operator and the value it compares." })
export class MeanderFilterRuleInput {
  @Field(() => String, {
    description:
      "A shape field (rows, columns, lattice, repeats, isHardcoded) or a characteristic key.",
  })
  field!: string;

  @Field(() => Boolean, {
    description: "What is and is_not compare with, for a boolean field.",
    nullable: true,
  })
  flag?: boolean | null;

  @Field(() => [Number], {
    description:
      "The number a comparison uses, or the two ends of a between, low first.",
    nullable: true,
  })
  numbers?: null | number[];

  @Field(() => MeanderFilterOperator, { description: "How to compare." })
  operator!: MeanderFilterOperatorValue;

  @Field(() => String, {
    description: "What eq and ne compare with, for the lattice.",
    nullable: true,
  })
  text?: null | string;
}

/** How a group joins the rules and groups in it. */
export const MeanderFilterCombinator = {
  AND: "and",
  OR: "or",
} as const;

/** One combinator of {@link MeanderFilterCombinator}. */
export type MeanderFilterCombinator =
  (typeof MeanderFilterCombinator)[keyof typeof MeanderFilterCombinator];

registerEnumType(MeanderFilterCombinator, {
  description: "How a filter group joins the rules and groups in it.",
  name: "MeanderFilterCombinator",
});

/** Rules and nested groups joined under one combinator. */
@InputType({ description: "Rules and nested groups under one combinator." })
export class MeanderFilterGroupInput {
  @Field(() => MeanderFilterCombinator, {
    description: "How the rules and groups are joined.",
  })
  combinator!: MeanderFilterCombinator;

  @Field(() => [MeanderFilterGroupInput], {
    description: "The groups nested in this one.",
    nullable: true,
  })
  groups?: MeanderFilterGroupInput[] | null;

  @Field(() => [MeanderFilterRuleInput], {
    description: "The rules of this group.",
    nullable: true,
  })
  rules?: MeanderFilterRuleInput[] | null;
}
