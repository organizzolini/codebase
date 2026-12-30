/* cspell:words canō */

import {
  type FiniteVerbForm,
  Lexeme,
  type NominalForm,
  Translation,
  Word,
  WordForm,
} from "@codebase/lexico-db";

import { createNominalForm, createPresentSingular } from "./forms";

import type { DataSource } from "typeorm";

/** Links the passage's words to their lexemes and forms; "arma" has two candidates, "cano" one. */
export async function seedWordCandidates(
  dataSource: DataSource,
): Promise<void> {
  const arma = await seedLexeme(dataSource, {
    forms: [
      createNominalForm("nominative", "plural"),
      createNominalForm("accusative", "plural"),
    ],
    lemma: "arma",
    meaning: "arms",
    partOfSpeech: "noun",
  });
  const cano = await seedLexeme(dataSource, {
    forms: [createPresentSingular("first")],
    lemma: "canō",
    meaning: "to sing",
    partOfSpeech: "verb",
  });

  await linkWord(dataSource, "arma", arma);
  await linkWord(dataSource, "cano", cano);
}

/** Links a passage word to each form of a lexeme. */
async function linkWord(
  dataSource: DataSource,
  data: string,
  lexeme: Lexeme,
): Promise<void> {
  const word = await dataSource.getRepository(Word).findOneByOrFail({ data });
  await dataSource.getRepository(WordForm).save(
    lexeme.forms.map((form) => {
      const wordForm = new WordForm();
      wordForm.form = form;
      wordForm.word = word;
      return wordForm;
    }),
  );
}

/** Saves a lexeme with its forms and one translation. */
async function seedLexeme(
  dataSource: DataSource,
  seed: {
    readonly forms: (FiniteVerbForm | NominalForm)[];
    readonly lemma: string;
    readonly meaning: string;
    readonly partOfSpeech: Lexeme["partOfSpeech"];
  },
): Promise<Lexeme> {
  const lexeme = new Lexeme();
  lexeme.lemma = seed.lemma;
  lexeme.partOfSpeech = seed.partOfSpeech;
  lexeme.forms = seed.forms;
  lexeme.translations = [new Translation(seed.meaning, lexeme)];
  return dataSource.getRepository(Lexeme).save(lexeme);
}
