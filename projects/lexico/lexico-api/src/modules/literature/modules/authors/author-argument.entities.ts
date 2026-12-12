import { ArgsType as ArgumentsType, Field, ID, Int } from "@nestjs/graphql";

import { AuthorLookupInput } from "./author-lookup-input.entities";

/** Arguments for finding a single author by lookup input or direct ID/slug. */
@ArgumentsType()
export class AuthorArguments {
  @Field(() => ID, { nullable: true })
  public id?: string;

  @Field(() => AuthorLookupInput, { nullable: true })
  public lookup?: AuthorLookupInput;

  @Field(() => String, { nullable: true })
  public slug?: string;
}

/** Arguments for searching authors. */
@ArgumentsType()
export class SearchAuthorsArguments {
  @Field(() => String, {
    description: "Returns edges after the given cursor.",
    nullable: true,
  })
  public after?: null | string;

  @Field(() => String, {
    description: "Returns edges before the given cursor.",
    nullable: true,
  })
  public before?: null | string;

  @Field(() => Int, {
    description: "Number of edges to return from the start.",
    nullable: true,
  })
  public first?: null | number;

  @Field(() => Int, {
    description: "Number of edges to return from the end.",
    nullable: true,
  })
  public last?: null | number;

  @Field(() => String)
  public query!: string;
}
