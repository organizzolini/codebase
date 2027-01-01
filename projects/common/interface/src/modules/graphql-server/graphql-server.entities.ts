import { Field, Int, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * Where a numbered page sits among the pages of a list.
 */
@ObjectType({ description: "Where a numbered page sits among the pages." })
export class NumberedPageInfo {
  @Field(() => Int, {
    description: "How many pages the whole list takes: at least one.",
  })
  public count!: number;

  @Field(() => Int, {
    description: "The page's place, from 1, kept within the pages there are.",
  })
  public page!: number;

  @Field(() => Int, { description: "The most rows a page holds." })
  public size!: number;
}

/**
 * Relay PageInfo containing pagination state.
 */
@ObjectType({ description: "Information about pagination in a connection." })
export class PageInfo {
  @Field(() => String, {
    description: "When paginating forwards, the cursor to continue.",
    nullable: true,
  })
  public endCursor?: string | undefined;

  @Field(() => Boolean, {
    description: "When paginating forwards, are there more items?",
  })
  public hasNextPage!: boolean;

  @Field(() => Boolean, {
    description: "When paginating backwards, are there more items?",
  })
  public hasPreviousPage!: boolean;

  @Field(() => String, {
    description: "When paginating backwards, the cursor to continue.",
    nullable: true,
  })
  public startCursor?: string | undefined;
}
