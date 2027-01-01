import {
  ArgsType as ArgumentsType,
  Field,
  ID,
  ObjectType,
} from "@nestjs/graphql";

import type { PartOfSpeech } from "@codebase/lexico-db";

// 🧬 Entities

/** Arguments for listing the word candidates of a token. */
@ArgumentsType()
export class WordCandidatesArguments {
  @Field(() => ID, {
    description: "Identifier of the token to look up candidates for.",
  })
  public tokenId!: string;
}

/**
 * One reading a clicked word can take: a lexeme and the form the word surfaces
 * as, such as "ablative singular" of "arma".
 */
@ObjectType("WordCandidate")
export class WordCandidateType {
  /** The lexeme's first English translation, or null when it has none. */
  @Field(() => String, { nullable: true })
  public definition!: null | string;

  /** The grammatical description of the matched form, such as "ablative singular". */
  @Field()
  public description!: string;

  /** The dictionary headword of the lexeme. */
  @Field()
  public lemma!: string;

  /** The identifier of the lexeme. */
  @Field(() => ID)
  public lexemeId!: string;

  /** The part of speech of the lexeme. */
  @Field(() => String)
  public partOfSpeech!: PartOfSpeech;

  /** Every English translation of the lexeme, in the order they were stored. */
  @Field(() => [String])
  public translations!: string[];
}
