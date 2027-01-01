import {
  ArgsType as ArgumentsType,
  Field,
  ID,
  InputType,
  Int,
  ObjectType,
  registerEnumType,
} from "@nestjs/graphql";

import { Paginated } from "@codebase/interface";
import { authorEra } from "@codebase/lexico-db";

import { DeletableType } from "../../../../../../deletable.entities";
import { PaginationArguments } from "../../../../../pagination/pagination-arguments.entities";

import type {
  AuthorDatabaseOnlyField,
  AuthorResolvedField,
} from "../../../../literature.types";
import type { GraphQLObjectOf } from "@codebase/interface";
import type { Author, AuthorEra } from "@codebase/lexico-db";

// 🧬 Entities

/** The GraphQL members of an author's era, each naming the stored value. */
export const AUTHOR_ERA_MEMBERS = {
  ARCHAIC: authorEra.archaic,
  CLASSICAL: authorEra.classical,
  IMPERIAL: authorEra.imperial,
  LATE: authorEra.late,
  MEDIEVAL: authorEra.medieval,
  NEO_LATIN: authorEra.neoLatin,
} as const;

registerEnumType(AUTHOR_ERA_MEMBERS, {
  description: "The period an author belongs to.",
  name: "AuthorEra",
});

/** An author of Latin literature. */
@ObjectType("Author")
export class AuthorType
  extends DeletableType
  implements
    GraphQLObjectOf<
      Author,
      AuthorType,
      AuthorDatabaseOnlyField,
      never,
      AuthorResolvedField
    >
{
  @Field(() => Int, {
    description: "The year the author died, negative for BCE.",
    nullable: true,
  })
  public endYear!: null | number | undefined;

  @Field(() => AUTHOR_ERA_MEMBERS, {
    description: "The period the author belongs to.",
    nullable: true,
  })
  public era!: AuthorEra | null | undefined;

  @Field(() => String, { nullable: true })
  public fullName!: null | string | undefined;

  @Field()
  public name!: string;

  @Field()
  public slug!: string;

  @Field(() => Int, {
    description: "The year the author was born, negative for BCE.",
    nullable: true,
  })
  public startYear!: null | number | undefined;
}

/** Relay connection type for literature authors. */
export const AuthorConnectionType = Paginated(AuthorType, "Author");

/** GraphQL lookup input for a literature author by ID or slug. */
@InputType()
export class AuthorLookupInput {
  @Field(() => ID, { nullable: true })
  public id?: string;

  @Field(() => String, { nullable: true })
  public slug?: string;
}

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
export class SearchAuthorsArguments extends PaginationArguments {
  @Field(() => String)
  public query!: string;
}
