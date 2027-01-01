import { Field, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/** A run of an equation's text. */
@ObjectType("EquationPart", {
  description: "A run of an equation's text, which may name an attribute.",
})
export class EquationPartEntity {
  @Field(() => String, {
    description: "The slug of the attribute it names; null for the rest.",
    nullable: true,
  })
  attribute!: null | string;

  @Field(() => String, { description: "The text, spaces included." })
  text!: string;
}

/** One condition of an equation. */
@ObjectType("EquationCondition", {
  description: "One of the conditions that all hold, or the sole formula.",
})
export class EquationConditionEntity {
  @Field(() => [EquationPartEntity], {
    description: "Its text, in order.",
  })
  parts!: EquationPartEntity[];
}
