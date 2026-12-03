import {
  mapRelation,
  mapRelationConnection,
  toDeletableFields,
} from "@codebase/interface";

import { toLexemeType } from "../lexemes/lexemes.utilities";
import { toFormType } from "../lexemes/modules/forms/forms.utilities";

import { LexemeWordFormType } from "./modules/word-forms/lexeme-word-form.entities";
import { WordFormType } from "./modules/word-forms/word-form.entities";
import { WordLexemeType } from "./modules/word-lexemes/word-lexeme.entities";
import { WordType } from "./modules/word-queries/word.entities";

import type {
  WordFormRelationField,
  WordLexemeRelationField,
  WordRelationField,
} from "./words.types";
import type { MappedFields } from "@codebase/interface";
import type { Word, WordForm, WordLexeme } from "@codebase/lexico-db";

// 🌎 Public Functions

/**
 * Maps a word-form link, with its form and word joined, to the type a lexeme
 * exposes it as.
 */
export function toLexemeWordFormType(wordForm: WordForm): LexemeWordFormType {
  return Object.assign(new LexemeWordFormType(), {
    form: toFormType(wordForm.form),
    id: wordForm.id,
    word: wordForm.word.data,
  });
}

/** Maps a word-form link, and the form it loaded, to its GraphQL type. */
export function toWordFormType(wordForm: WordForm): WordFormType {
  return Object.assign(new WordFormType(), {
    ...toDeletableFields(wordForm),
    form: mapRelation(wordForm.form, toFormType),
  } satisfies MappedFields<WordFormType, WordFormRelationField>);
}

/** Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type. */
export function toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType {
  return Object.assign(new WordLexemeType(), {
    ...toDeletableFields(wordLexeme),
    lexeme: mapRelation(wordLexeme.lexeme, toLexemeType),
  } satisfies MappedFields<WordLexemeType, WordLexemeRelationField>);
}

/** Maps a word, and each link it loaded, to its GraphQL type. */
export function toWordType(word: Word): WordType {
  return Object.assign(new WordType(), {
    ...toDeletableFields(word),
    data: word.data,
    wordForms: mapRelationConnection(word.wordForms, toWordFormType),
    wordLexemes: mapRelationConnection(word.wordLexemes, toWordLexemeType),
  } satisfies MappedFields<WordType, WordRelationField>);
}

// 🔏 Private Functions
