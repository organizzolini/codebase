import {
  ArgsType as ArgumentsType,
  Field,
  ID,
  ObjectType,
} from "@nestjs/graphql";

import {
  AuthorConnectionType,
  type AuthorType,
} from "../authors/modules/author-queries/author-queries.entities";
import {
  LineConnectionType,
  type LineType,
} from "../lines/modules/line-queries/line-queries.entities";
import {
  TextConnectionType,
  type TextType,
} from "../texts/modules/text-queries/text-queries.entities";

import type { Connection } from "@codebase/interface";

// 🧬 Entities

/** Aggregated result set for a literature search across authors, texts, and lines. */
@ObjectType()
export class LiteratureSearchResult {
  @Field(() => AuthorConnectionType)
  public authors!: Connection<AuthorType>;

  @Field(() => LineConnectionType)
  public lines!: Connection<LineType>;

  @Field(() => TextConnectionType)
  public texts!: Connection<TextType>;
}

/** Arguments for searching literature across authors, texts, and lines. */
@ArgumentsType()
export class SearchLiteratureArguments {
  @Field(() => ID, { nullable: true })
  public authorId?: string;

  @Field(() => String)
  public query!: string;
}
