// 🧬 Entities

import { Field, ObjectType } from "@nestjs/graphql";

import { DeletableType } from "../../../../deletable.entities";

import type {
  PrincipalPartDatabaseOnlyField,
  PronunciationDatabaseOnlyField,
  TranslationDatabaseOnlyField,
} from "./lexeme-details.types";
import type { GraphQLObjectOf } from "@codebase/interface";
import type {
  PrincipalPart,
  Pronunciation,
  PronunciationVariant,
  Translation,
} from "@codebase/lexico-db";

/** A named principal part a lexeme is cited by, such as its infinitive. */
@ObjectType("PrincipalPart")
export class PrincipalPartType
  extends DeletableType
  implements
    GraphQLObjectOf<
      PrincipalPart,
      PrincipalPartType,
      PrincipalPartDatabaseOnlyField
    >
{
  @Field()
  public name!: string;

  @Field(() => [String])
  public text!: string[];
}

/** How a lexeme is pronounced in one tradition. */
@ObjectType("Pronunciation")
export class PronunciationType
  extends DeletableType
  implements
    GraphQLObjectOf<
      Pronunciation,
      PronunciationType,
      PronunciationDatabaseOnlyField
    >
{
  @Field(() => String, { nullable: true })
  public phonemes!: null | string | undefined;

  @Field(() => String, { nullable: true })
  public phonemic!: null | string | undefined;

  @Field(() => String, { nullable: true })
  public phonetic!: null | string | undefined;

  @Field(() => String)
  public variant!: PronunciationVariant;
}

/** One English translation of a lexeme. */
@ObjectType("Translation")
export class TranslationType
  extends DeletableType
  implements
    GraphQLObjectOf<Translation, TranslationType, TranslationDatabaseOnlyField>
{
  @Field()
  public data!: string;
}
