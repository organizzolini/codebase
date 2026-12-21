import {
  ArgsType as ArgumentsType,
  Field,
  InputType,
  Int,
  ObjectType,
} from "@nestjs/graphql";

import { MeanderFilterGroupInput } from "../../../meanders/modules/meander-filter/meander-filter.entities";

import { GROUP_BY_ARGUMENT_DESCRIPTION } from "./meander-group-tree.constants";

// 🧬 Entities

/** One group: its key at one level, its count, and the groups nested in it. */
@ObjectType({ description: "A group of meanders and its exact count." })
export class MeanderGroupEntity {
  @Field(() => Int, { description: "How many meanders the group holds." })
  count!: number;

  @Field(() => String, { description: "The level this group is a key of." })
  field!: string;

  @Field(() => [MeanderGroupEntity], {
    description: "The groups of the next level, empty at the last.",
  })
  groups!: MeanderGroupEntity[];

  @Field(() => String, {
    description:
      "The key: a number, true or false, a lattice, or rows and columns as RxC.",
  })
  value!: string;
}

/** One level to group by. */
@InputType({ description: "One level to group meanders by." })
export class MeanderGroupLevelInput {
  @Field(() => String, {
    description:
      "rows, columns, rowsColumns, lattice, isHardcoded or a characteristic key.",
  })
  field!: string;
}

/** What a `meanderGroups` query asks for. */
@ArgumentsType()
export class MeanderGroupsArguments {
  @Field(() => MeanderFilterGroupInput, {
    description: "The meanders to group, as in `meanders`; all when left out.",
    nullable: true,
  })
  filter?: MeanderFilterGroupInput | null;

  @Field(() => [MeanderGroupLevelInput], {
    description: GROUP_BY_ARGUMENT_DESCRIPTION,
  })
  groupBy!: MeanderGroupLevelInput[];
}
