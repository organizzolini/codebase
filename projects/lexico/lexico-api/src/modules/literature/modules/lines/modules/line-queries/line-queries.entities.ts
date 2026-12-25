import {
  ArgsType as ArgumentsType,
  Field,
  ID,
  InputType,
  Int,
  ObjectType,
} from "@nestjs/graphql";

import { Paginated } from "@codebase/interface";

import { DeletableType } from "../../../../../../deletable.entities";
import { PaginationArguments } from "../../../../../pagination/pagination-arguments.entities";
import { AuthorType } from "../../../authors/modules/author-queries/author-queries.entities";
import { TextType } from "../../../texts/modules/text-queries/text-queries.entities";

import type {
  LineRelationField,
  LineResolvedField,
} from "../../../../literature.types";
import type { GraphQLObjectOf, Related } from "@codebase/interface";
import type { Line } from "@codebase/lexico-db";

/** One line of a classical Latin text. */
@ObjectType("Line")
export class LineType
  extends DeletableType
  implements
    GraphQLObjectOf<
      Line,
      LineType,
      never,
      LineRelationField,
      LineResolvedField
    >
{
  @Field(() => AuthorType)
  public author!: Related<AuthorType>;

  @Field()
  public data!: string;

  @Field()
  public index!: number;

  @Field()
  public label!: string;

  @Field(() => TextType)
  public text!: Related<TextType>;
}

/** Relay connection type for literature lines. */
export const LineConnectionType = Paginated(LineType, "Line");

/** GraphQL range input for literature line queries. */
@InputType()
export class LinesRangeInput {
  @Field(() => Int, { nullable: true })
  public endIndex?: null | number;

  @Field(() => Int, { nullable: true })
  public startIndex?: null | number;
}

/** Arguments for querying literature lines. */
@ArgumentsType()
export class LinesArguments {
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

  @Field(() => LinesRangeInput, { nullable: true })
  public range?: LinesRangeInput;

  @Field(() => ID, { nullable: true })
  public textId?: null | string;
}

/** Arguments for searching lines. */
@ArgumentsType()
export class SearchLinesArguments {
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

  @Field(() => ID, { nullable: true })
  public textId?: null | string;
}

/** Arguments for paging one text's lines. */
@ArgumentsType()
export class TextLinesArguments extends PaginationArguments {
  @Field(() => Int, {
    description:
      "Runs a page of `first` edges on until it includes the line at this index, or the text ends.",
    nullable: true,
  })
  public throughIndex?: null | number;
}
