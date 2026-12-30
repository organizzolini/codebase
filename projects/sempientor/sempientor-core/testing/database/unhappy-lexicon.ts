import { insertedId } from "./sempientor-database";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Synthetic dictionary: lemma, part of speech, glosses. */
const ENTRIES: [string, string, string[]][] = [
  ["happy", "adj", ["Feeling pleasure.", "Fortunate."]],
  ["happiness", "noun", ["The state of being happy."]],
  ["unhappy", "adj", ["Not happy."]],
];

/** Discovered affixes: form, kind, and the definitions of their induced senses. */
const AFFIXES: [string, string, (null | string)[]][] = [
  ["un", "prefix", ["not"]],
  ["ness", "suffix", [null]],
];

/** Builds the lexicon, the affixes with their senses, and `unhappy` stated as `un+happy`. */
export async function seedUnhappy(
  database: DatabaseTestingModule,
): Promise<void> {
  for (const [lemma, partOfSpeech, glosses] of ENTRIES) {
    const word = await insertedId(
      database,
      `insert into words (language, lemma, part_of_speech, etymology_number)
       values ('en', $1, $2, 0) returning id`,
      [lemma, partOfSpeech],
    );

    for (const [position, gloss] of glosses.entries()) {
      await insertedId(
        database,
        "insert into senses (word_id, position, gloss) values ($1, $2, $3) returning id",
        [word, position, gloss],
      );
    }
  }

  await insertedId(
    database,
    "insert into morphemes (form, kind, language) values ('happy', 'root', 'en') returning id",
    [],
  );

  for (const [form, kind, definitions] of AFFIXES) {
    const morpheme = await insertedId(
      database,
      "insert into morphemes (form, kind, language) values ($1, $2, 'en') returning id",
      [form, kind],
    );

    for (const [position, definition] of definitions.entries()) {
      await insertedId(
        database,
        "insert into morpheme_senses (morpheme_id, position, definition, selected_parts_of_speech) values ($1, $2, $3, '{}') returning id",
        [morpheme, position, definition],
      );
    }
  }

  // `unhappy` is split as `un+happy` in its etymology: one split, listed by Wiktionary.
  await insertedId(
    database,
    `insert into word_morphemes (word_id, split, position, morpheme_id, in_wiktionary)
     select w.id, 0, 0, m.id, true from words w, morphemes m
      where w.lemma = 'unhappy' and m.form = 'un' and m.kind = 'prefix'
     returning word_id as id`,
    [],
  );
  await insertedId(
    database,
    `insert into word_morphemes (word_id, split, position, morpheme_id, in_wiktionary)
     select w.id, 0, 1, m.id, true from words w, morphemes m
      where w.lemma = 'unhappy' and m.form = 'happy' and m.kind = 'root'
     returning word_id as id`,
    [],
  );
}
