import { Field, ID, Int, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/** The values one meander holds of one selected attribute. */
@ObjectType("MeanderAttribute")
export class MeanderAttributeEntity {
  @Field(() => String, { description: "The selected attribute's slug." })
  slug!: string;

  @Field(() => [String], {
    description:
      "A number attribute's number as text, 0 where none is stored; else the slugs of the values it holds, empty for none.",
  })
  values!: string[];
}

/** One meander, addressed by its Code. */
@ObjectType({ description: "A meander, addressed by its Code." })
export class MeanderEntity {
  @Field(() => [MeanderAttributeEntity], {
    description: "The values of the attributes the query selects.",
  })
  attributes!: MeanderAttributeEntity[];

  @Field(() => String, { description: "The meander's Code." })
  code!: string;

  @Field(() => Int, { description: "How many columns one repeat spans." })
  columns!: number;

  @Field(() => ID, { description: "The meander's id." })
  id!: string;

  @Field(() => Boolean, {
    description: "Whether it came from the historical corpus.",
  })
  isHardcoded!: boolean;

  @Field(() => String, { description: "Which lattice it sits on." })
  lattice!: string;

  @Field(() => Int, { description: "How many times its unit repeats." })
  repeats!: number;

  @Field(() => Int, { description: "How many rows deep it is." })
  rows!: number;

  @Field(() => [String], {
    description: "Sorted Codes of the symmetry class's other members.",
  })
  symmetricalCodes!: string[];
}
