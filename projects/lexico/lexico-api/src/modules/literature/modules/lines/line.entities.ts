import { Field, ObjectType } from "@nestjs/graphql";

import { Paginated } from "@codebase/interface";

import { DeletableType } from "../../../../deletable.entities";
import { AuthorType } from "../authors/author.entities";
import { TextType } from "../texts/texts.entities";

import type {
  LineRelationField,
  LineResolvedField,
} from "../../literature.types";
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
