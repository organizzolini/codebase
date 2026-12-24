/* cspell:words FULLTEXT bellissimus bellun canicula cantoque cantonis cantor cantorum cantosum diligo duco fero fortunae fortunx gero laudo laudove laudō lupusve porto puella puellam puellamque tabula veho vocabant voco */

import { getRepositoryToken } from "@nestjs/typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { ConditionOperator } from "@codebase/interface";
import {
  Lexeme,
  type PartOfSpeech,
  Translation,
  Word,
  WordLexeme,
} from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalytical,
  startLexicoDatabaseTestingModule,
} from "../../../../../testing/database";
import {
  DICTIONARY_PROVIDERS,
  query,
  where,
} from "../../../../../testing/fixtures/dictionary-queries";
import { DictionaryLemmasService } from "../dictionary-lemmas/dictionary-lemmas.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** A lemma to seed: its part of speech, meanings and inflected words. */
type Seed = [string, PartOfSpeech, string[], string[]?];

const SEEDS: Seed[] = [
  ["-que", "conjunction", ["and"]],
  ["-ve", "conjunction", ["or"]],
  ["ab", "preposition", ["from"]],
  ["amo", "verb", ["love, to cherish", "beloved, dear"]],
  ["Amor", "properNoun", ["Love, the god"]],
  ["bellissimus", "adjective", ["prettiest"]],
  ["bellum", "noun", ["war"]],
  ["bellus", "adjective", ["pretty"]],
  ["canicula", "noun", ["wolfish creature"]],
  ["canis", "noun", ["wolf"]],
  ["canti", "noun", ["songs"]],
  ["canto", "verb", ["sing"], ["canto"]],
  ["cantonis", "noun", ["cantonis"]],
  ["cantor", "noun", ["cantor"]],
  ["cantorum", "noun", ["cantorum"]],
  ["cantosum", "adjective", []],
  ["diligo", "verb", ["love"]],
  ["duco", "verb", ["lead"]],
  ["fero", "verb", ["carry, bear"]],
  ["fortuna", "noun", ["luck"]],
  ["fortunae", "noun", ["of luck"]],
  ["gero", "verb", ["to carry on"]],
  ["latro", "verb", ["howl like a wolf"]],
  ["laudo", "verb", ["praise"]],
  ["porto", "verb", ["carry"]],
  ["puella", "noun", ["girl"], ["puellam"]],
  ["si", "conjunction", ["if"]],
  ["sine", "preposition", ["without"]],
  ["tabula1", "noun", ["board 1"]],
  ["tabula2", "noun", ["board 2"]],
  ["veho", "verb", ["carry", "convey"]],
  ["voco", "verb", ["call"], ["vocabant"]],
];

/**
 * What a text finds in a real `lexico_testing` database, best first: every
 * lemma that the separate Latin and English searches before it found, and how.
 */
describe("search matching integration suite", () => {
  let database: DatabaseTestingModule;
  let dictionary: DictionaryLemmasService;

  beforeAll(async () => {
    database = await startLexicoDatabaseTestingModule([
      Lexeme,
      Translation,
      Word,
      WordLexeme,
    ]);

    for (const [lemma, partOfSpeech, meanings, words = []] of SEEDS) {
      const lexeme = Object.assign(new Lexeme(), { lemma, partOfSpeech });
      lexeme.translations = meanings.map(
        (meaning) => new Translation(meaning, lexeme),
      );
      await database.repository(Lexeme).save(lexeme);

      for (const data of words) {
        const word = await database
          .repository(Word)
          .save(Object.assign(new Word(), { data }));
        await database
          .repository(WordLexeme)
          .save(Object.assign(new WordLexeme(), { lexeme, word }));
      }
    }
    await ingestAnalytical(database);
    ({ instance: dictionary } = await buildTestingModule(
      DictionaryLemmasService,
      {
        providers: [
          ...DICTIONARY_PROVIDERS,
          {
            provide: getRepositoryToken(Lexeme),
            useValue: database.repository(Lexeme),
          },
        ],
      },
    ));
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it.each<[string, string[]]>([
    ["puellam", ["puella WORD_EXACT"]],
    ["puellamque", ["puella WORD_EXACT", "-que ENCLITIC"]],
    ["sine", ["si LEMMA_EXACT", "sine LEMMA_EXACT"]],
    ["tabula", ["tabula1 PREFIX", "tabula2 PREFIX"]],
    ["bellun", ["bellum FUZZY 1", "bellus FUZZY 1"]],
    ["fortunx", ["fortuna FUZZY 1", "fortunae FUZZY 2"]],
    ["vocabant", ["voco WORD_EXACT"]],
    [
      "cantoque",
      [
        "canto LEMMA_EXACT",
        "-que ENCLITIC",
        "cantonis PREFIX",
        "cantor PREFIX",
        "cantorum PREFIX",
        "cantosum PREFIX",
        "canti FUZZY 1",
      ],
    ],
    // A translation starting with the text outranks a lemma that does.
    [
      "canto",
      [
        "canto LEMMA_EXACT",
        "cantonis TRANSLATION_PREFIX",
        "cantor TRANSLATION_PREFIX",
        "cantorum TRANSLATION_PREFIX",
        "cantosum PREFIX",
        "canti FUZZY 1",
      ],
    ],
    ["laudove", ["laudo LEMMA_EXACT", "-ve ENCLITIC"]],
    ["laudō", ["laudo LEMMA_EXACT"]],
    ["lupusve", []],
    ["ab", ["ab LEMMA_EXACT"]],
    [
      "love",
      [
        "diligo TRANSLATION_EXACT",
        "amo TRANSLATION_PREFIX",
        "Amor TRANSLATION_PREFIX",
      ],
    ],
    [
      "wolf",
      [
        "canis TRANSLATION_EXACT",
        "canicula TRANSLATION_PREFIX",
        "latro TRANSLATION_FULLTEXT",
      ],
    ],
    [
      "carry",
      [
        "porto TRANSLATION_EXACT",
        "veho TRANSLATION_EXACT",
        "fero TRANSLATION_PREFIX",
        "gero TRANSLATION_FULLTEXT",
      ],
    ],
  ])("finds the lemmas for %s", async (text, expected) => {
    const { lemmas } = await dictionary.lemmas(
      query({
        filtering: { root: where("text", ConditionOperator.MATCHES, text) },
        selecting: { attributes: [] },
      }),
    );

    expect(
      lemmas.map(({ lemma, match }) =>
        [lemma, match?.source, match?.distance].filter(Boolean).join(" "),
      ),
    ).toStrictEqual(expected);
  });
});
