import { Field, ObjectType } from "@nestjs/graphql";

import { LevelPage, LevelPageInfo } from "@codebase/interface";

import { MeanderEntity } from "../meanders/meanders.entities";

import type { GraphQLData } from "@codebase/interface";

// 🧬 Entities

/** One page of a query's headings, or of its meanders once they are reached. */
@ObjectType("MeandersPage")
export class MeandersPageEntity {
  @Field(() => LevelPage, {
    description:
      "The page's headings; null once the path is as deep as the grouping.",
    nullable: true,
  })
  groups?: GraphQLData<LevelPage> | null;

  @Field(() => [MeanderEntity], {
    description:
      "The page's meanders; null until the path is as deep as the grouping.",
    nullable: true,
  })
  meanders?: MeanderEntity[] | null;

  @Field(() => LevelPageInfo, {
    description:
      "The page's place and size, and how many meanders the path holds.",
  })
  pageInfo!: GraphQLData<LevelPageInfo>;
}
