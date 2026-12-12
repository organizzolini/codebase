import { Field, InputType, Int, ObjectType } from "@nestjs/graphql";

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
  public number!: number;

  @Field(() => Int, { description: "How many rows a page holds at most." })
  public size!: number;
}

/**
 * The numbered page a query asks for; an API's page input extends it.
 */
@InputType({ isAbstract: true })
export abstract class NumberedPageInput {
  @Field(() => Int, {
    description: "The page's place among the pages, from 1.",
  })
  public number!: number;

  @Field(() => Int, { description: "How many rows a page holds." })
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
