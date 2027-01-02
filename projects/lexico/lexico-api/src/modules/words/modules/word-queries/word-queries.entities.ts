// 🧬 Entities

import {
  ArgsType as ArgumentsType,
  Field,
  ID,
  ObjectType,
} from "@nestjs/graphql";

import { Paginated } from "@codebase/interface";

import { DeletableType } from "../../../../deletable.entities";
import { FormType } from "../../../lexemes/modules/forms/form.entities";
import { WordFormType } from "../word-forms/word-form.entities";
import { WordLexemeType } from "../word-lexemes/word-lexeme.entities";

import type { WordRelationField } from "../../words.types";
import type { Connection, GraphQLObjectOf } from "@codebase/interface";
import type { Word } from "@codebase/lexico-db";

/**
 * One form of a lexeme and a written word that surfaces as it, such as the
 * genitive singular of "rosa" and "rosae". A form several words can surface as
 * appears once per word.
 */
@ObjectType("LexemeWordForm")
export class LexemeWordFormType {
  /** The form side of the link. */
  @Field(() => FormType)
  public form!: FormType;

  /** The identifier of the link between the form and its word. */
  @Field(() => ID)
  public id!: string;

  /** The word as written. */
  @Field()
  public word!: string;
}

/**
 * GraphQL arguments for word lookup queries.
 */
@ArgumentsType()
export class WordArguments {
  @Field(() => String, {
    description: "Surface word data to look up.",
  })
  public data!: string;
}

/** Relay connection for word-form links of one surface word. */
export const WordFormConnectionType = Paginated(WordFormType, "WordForm");

/** Relay connection for word-lexeme links of one surface word. */
export const WordLexemeConnectionType = Paginated(WordLexemeType, "WordLexeme");

/** Relay connection for words reachable from one lexeme's forms. */
export const LexemeWordFormConnectionType = Paginated(
  LexemeWordFormType,
  "LexemeWordForm",
);

/**
 * GraphQL arguments for multiple words lookup queries.
 */
@ArgumentsType()
export class WordsArguments {
  @Field(() => [String], {
    description: "List of surface word data to look up.",
  })
  public data!: string[];
}

/** A written Latin word, linked to every form and lexeme it can be. */
@ObjectType("Word")
export class WordType
  extends DeletableType
  implements GraphQLObjectOf<Word, WordType, never, WordRelationField>
{
  @Field()
  public data!: string;

  /** Every morphological form this word can surface as. */
  @Field(() => WordFormConnectionType)
  public wordForms!: Connection<WordFormType>;

  /** Every lexeme this word can represent. */
  @Field(() => WordLexemeConnectionType)
  public wordLexemes!: Connection<WordLexemeType>;
}
