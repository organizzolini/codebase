// 🧬 Entities

import {
  ArgsType as ArgumentsType,
  Field,
  Float,
  ID,
  ObjectType,
} from "@nestjs/graphql";

import { Paginated } from "@codebase/interface";

import { DeletableType } from "../../../../deletable.entities";
import { FormType } from "../forms/form.entities";
import { InflectionType } from "../inflections/inflection.entities";
import {
  PrincipalPartType,
  PronunciationType,
  TranslationType,
} from "../lexeme-details/lexeme-details.entities";

import type {
  LexemeDatabaseOnlyField,
  LexemeRelationField,
} from "./lexeme-queries.types";
import type { Connection, GraphQLObjectOf } from "@codebase/interface";
import type { Lexeme, PartOfSpeech } from "@codebase/lexico-db";

/**
 * GraphQL arguments for a single lexeme lookup by ID.
 */
@ArgumentsType()
export class LexemeArguments {
  @Field(() => ID, {
    description: "ID of the lexeme to retrieve.",
  })
  public id!: string;
}

/** Relay connection for forms linked to one lexeme. */
export const FormConnectionType = Paginated(FormType, "Form");

/** Relay connection for principal parts linked to one lexeme. */
export const PrincipalPartConnectionType = Paginated(
  PrincipalPartType,
  "PrincipalPart",
);

/** Relay connection for pronunciations linked to one lexeme. */
export const PronunciationConnectionType = Paginated(
  PronunciationType,
  "Pronunciation",
);

/** Relay connection for translations linked to one lexeme. */
export const TranslationConnectionType = Paginated(
  TranslationType,
  "Translation",
);

/**
 * GraphQL arguments for batch lexemes lookup by IDs.
 */
@ArgumentsType()
export class LexemesArguments {
  @Field(() => [ID], {
    description: "List of lexeme IDs to retrieve.",
  })
  public ids!: string[];
}

/** A Latin dictionary entry with its forms, inflection, and translations. */
@ObjectType("Lexeme")
export class LexemeType
  extends DeletableType
  implements
    GraphQLObjectOf<
      Lexeme,
      LexemeType,
      LexemeDatabaseOnlyField,
      LexemeRelationField
    >
{
  @Field(() => Float)
  public disambiguator!: number;

  @Field(() => String, { nullable: true })
  public etymology!: string | undefined;

  @Field(() => FormConnectionType)
  public forms!: Connection<FormType>;

  @Field(() => InflectionType, { nullable: true })
  public inflection!: InflectionType | null | undefined;

  @Field()
  public lemma!: string;

  @Field(() => String)
  public partOfSpeech!: PartOfSpeech;

  @Field(() => PrincipalPartConnectionType)
  public principalParts!: Connection<PrincipalPartType>;

  @Field(() => PronunciationConnectionType, { nullable: true })
  public pronunciations!: Connection<PronunciationType> | null | undefined;

  @Field(() => TranslationConnectionType, { nullable: true })
  public translations!: Connection<TranslationType> | null | undefined;
}
