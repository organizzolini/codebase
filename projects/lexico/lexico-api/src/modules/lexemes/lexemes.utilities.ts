import {
  mapNullableRelation,
  mapNullableRelationConnection,
  mapRelationConnection,
  toDeletableFields,
} from "@codebase/interface";

import { toFormType } from "./modules/forms/forms.utilities";
import { toInflectionType } from "./modules/inflections/inflections.utilities";
import { PrincipalPartType } from "./modules/lexeme-details/principal-part.entities";
import { PronunciationType } from "./modules/lexeme-details/pronunciation.entities";
import { TranslationType } from "./modules/lexeme-details/translation.entities";
import { LexemeType } from "./modules/lexeme-queries/lexeme.entities";

import type { LexemeRelationField } from "./lexemes.types";
import type { GraphQLFields, MappedFields } from "@codebase/interface";
import type {
  Lexeme,
  PrincipalPart,
  Pronunciation,
  Translation,
} from "@codebase/lexico-db";

// 🌎 Public Functions

/** Maps a lexeme entity, and each relation it loaded, to its GraphQL type. */
export function toLexemeType(lexeme: Lexeme): LexemeType {
  return Object.assign(new LexemeType(), {
    ...toDeletableFields(lexeme),
    disambiguator: lexeme.disambiguator,
    etymology: lexeme.etymology,
    forms: mapRelationConnection(lexeme.forms, toFormType),
    inflection: mapNullableRelation(lexeme.inflection, toInflectionType),
    lemma: lexeme.lemma,
    partOfSpeech: lexeme.partOfSpeech,
    principalParts: mapRelationConnection(
      lexeme.principalParts,
      toPrincipalPartType,
    ),
    pronunciations: mapNullableRelationConnection(
      lexeme.pronunciations,
      toPronunciationType,
    ),
    translations: mapNullableRelationConnection(
      lexeme.translations,
      toTranslationType,
    ),
  } satisfies MappedFields<LexemeType, LexemeRelationField>);
}

/** Maps a principal part entity to its GraphQL type. */
export function toPrincipalPartType(
  principalPart: PrincipalPart,
): PrincipalPartType {
  return Object.assign(new PrincipalPartType(), {
    ...toDeletableFields(principalPart),
    name: principalPart.name,
    text: principalPart.text,
  } satisfies GraphQLFields<PrincipalPartType>);
}

/** Maps a pronunciation entity to its GraphQL type. */
export function toPronunciationType(
  pronunciation: Pronunciation,
): PronunciationType {
  return Object.assign(new PronunciationType(), {
    ...toDeletableFields(pronunciation),
    phonemes: pronunciation.phonemes,
    phonemic: pronunciation.phonemic,
    phonetic: pronunciation.phonetic,
    variant: pronunciation.variant,
  } satisfies GraphQLFields<PronunciationType>);
}

/** Maps a translation entity to its GraphQL type. */
export function toTranslationType(translation: Translation): TranslationType {
  return Object.assign(new TranslationType(), {
    ...toDeletableFields(translation),
    data: translation.data,
  } satisfies GraphQLFields<TranslationType>);
}

// 🔏 Private Functions
