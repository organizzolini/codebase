import {
  ArgsType as ArgumentsType,
  Field,
  ID,
  Int,
  ObjectType,
} from "@nestjs/graphql";

import { Paginated } from "@codebase/interface";

import { MeanderFilterGroupInput } from "./modules/meander-filter/meander-filter.entities";
import {
  FILTER_ARGUMENT_DESCRIPTION,
  SORT_ARGUMENT_DESCRIPTION,
} from "./modules/meander-query/meander-query.constants";
import { MeanderSortInput } from "./modules/meander-sort/meander-sort.entities";

// 🧬 Entities

/** The values one meander holds of one selected attribute. */
@ObjectType("MeanderAttribute")
export class MeanderAttributeEntity {
  @Field(() => String, { description: "The selected attribute's slug." })
  slug!: string;

  @Field(() => [String], {
    description: "The slugs of the values it holds there; empty for none.",
  })
  values!: string[];
}

/** One meander, addressed by its Code. */
@ObjectType({ description: "A meander, addressed by its Code." })
export class MeanderEntity {
  @Field(() => [MeanderAttributeEntity], {
    description:
      "The values of the attributes `meanders` selects; null from `galleryMeanders`.",
    nullable: true,
  })
  attributes?: MeanderAttributeEntity[] | null;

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

/** A page of meanders, with page info and an exact total. */
@ObjectType({ description: "A page of meanders." })
export class MeanderConnection extends Paginated(MeanderEntity) {}

/** What a `meanders` query asks for. */
@ArgumentsType()
export class MeandersArgs {
  @Field(() => String, {
    description: "The cursor of the last meander already seen.",
    nullable: true,
  })
  after?: null | string;

  @Field(() => MeanderFilterGroupInput, {
    description: FILTER_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  filter?: MeanderFilterGroupInput | null;

  @Field(() => Int, {
    description: "How many meanders to return; 50 when left out, at most 200.",
    nullable: true,
  })
  first?: number;

  @Field(() => Int, {
    description:
      "How many meanders to skip first, after the cursor if there is one; to jump to a page.",
    nullable: true,
  })
  offset?: number;

  @Field(() => [MeanderSortInput], {
    description: SORT_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  sort?: MeanderSortInput[] | null;
}
