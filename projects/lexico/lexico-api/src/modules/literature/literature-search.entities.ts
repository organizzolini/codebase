import {
  ArgsType as ArgumentsType,
  Field,
  ID,
  ObjectType,
} from "@nestjs/graphql";

import { AuthorConnectionType } from "./modules/authors/author.entities";
import { LineConnectionType } from "./modules/lines/line.entities";
import { TextConnectionType } from "./modules/texts/texts.entities";

import type { AuthorType } from "./modules/authors/author.entities";
import type { LineType } from "./modules/lines/line.entities";
import type { TextType } from "./modules/texts/texts.entities";
import type { Connection } from "@codebase/interface";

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
