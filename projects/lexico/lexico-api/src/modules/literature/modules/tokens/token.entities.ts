import { Field, ObjectType } from "@nestjs/graphql";

import { Paginated } from "@codebase/interface";

import { DeletableType } from "../../../../deletable.entities";
import { WordType } from "../../../words/modules/word-queries/word-queries.entities";
import { AuthorType } from "../authors/author.entities";
import { LineType } from "../lines/line.entities";
import { TextType } from "../texts/texts.entities";

import type { TokenRelationField } from "../../literature.types";
import type { GraphQLObjectOf, Related } from "@codebase/interface";
import type { Token } from "@codebase/lexico-db";

/** One word or punctuation mark parsed from a line. */
@ObjectType("Token")
export class TokenType
  extends DeletableType
  implements GraphQLObjectOf<Token, TokenType, never, TokenRelationField>
{
  @Field(() => AuthorType)
  public author!: Related<AuthorType>;

  @Field()
  public data!: string;

  @Field()
  public index!: number;

  @Field()
  public isPunctuation!: boolean;

  @Field(() => LineType)
  public line!: Related<LineType>;

  @Field(() => TextType)
  public text!: Related<TextType>;

  @Field(() => WordType, { nullable: true })
  public word!: null | Related<WordType> | undefined;
}

/** Relay connection type for literature tokens. */
export const TokenConnectionType = Paginated(TokenType, "Token");
