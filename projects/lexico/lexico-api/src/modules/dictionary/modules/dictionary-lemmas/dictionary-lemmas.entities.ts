import { Field, ID, Int, ObjectType } from "@nestjs/graphql";

import { LevelPageInfo } from "@codebase/interface";

import { FormType } from "../../../lexemes/modules/forms/form.entities";
import { InflectionType } from "../../../lexemes/modules/inflections/inflection.entities";
import {
  FormConnectionType,
  PrincipalPartConnectionType,
  PronunciationConnectionType,
  TranslationConnectionType,
} from "../../../lexemes/modules/lexeme-queries/lexeme-queries.entities";
import { SearchMatchSource } from "../search/modules/search-results/search-results.entities";

import type {
  PrincipalPartType,
  PronunciationType,
  TranslationType,
} from "../../../lexemes/modules/lexeme-details/lexeme-details.entities";
import type { Connection, GraphQLData } from "@codebase/interface";
import type { PartOfSpeech } from "@codebase/lexico-db";

// 🧬 Entities

/** How a scored filter matched a lemma. */
@ObjectType("DictionaryMatch")
export class DictionaryMatchEntity {
  @Field(() => Int, {
    description: "Edits of a similar match from the text.",
    nullable: true,
  })
  distance?: null | number;

  @Field(() => String, {
    description: "The enclitic split from the text to match.",
    nullable: true,
  })
  enclitic?: null | string;

  @Field(() => SearchMatchSource)
  source!: SearchMatchSource;
}

/** A lemma, with the parts a query selected; the rest are null. */
@ObjectType("DictionaryLemma")
export class DictionaryLemmaEntity {
  @Field(() => String, { nullable: true })
  etymology?: null | string;

  @Field(() => FormConnectionType, { nullable: true })
  forms?: Connection<FormType> | null;

  @Field(() => Int, {
    description: "Uses of its words in the library.",
    nullable: true,
  })
  frequency?: null | number;

  @Field(() => ID)
  id!: string;

  @Field(() => InflectionType, { nullable: true })
  inflection?: InflectionType | null;

  @Field(() => String)
  lemma!: string;

  @Field(() => DictionaryMatchEntity, {
    description: "Null without a scored filter.",
    nullable: true,
  })
  match?: DictionaryMatchEntity | null;

  @Field(() => String)
  partOfSpeech!: PartOfSpeech;

  @Field(() => PrincipalPartConnectionType, { nullable: true })
  principalParts?: Connection<PrincipalPartType> | null;

  @Field(() => PronunciationConnectionType, { nullable: true })
  pronunciation?: Connection<PronunciationType> | null;

  @Field(() => TranslationConnectionType, { nullable: true })
  translations?: Connection<TranslationType> | null;
}

/** One page of the lemmas a query matches. */
@ObjectType("DictionaryLemmaPage")
export class DictionaryLemmaPageEntity {
  @Field(() => [DictionaryLemmaEntity])
  lemmas!: DictionaryLemmaEntity[];

  @Field(() => LevelPageInfo)
  pageInfo!: GraphQLData<LevelPageInfo>;
}
