/* cspell:words ltrim āēīōūȳăĕĭŏŭäëïöüÿ aeiouyaeiouaeiouy */

import type { DictionaryColumn, DictionaryTable } from "./dictionary-map.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** A lemma without case, macrons, ligatures or leading hyphen. */
export const ALPHABETICAL_EXPRESSION =
  "ltrim(replace(replace(translate(lower(lexemes.lemma), 'āēīōūȳăĕĭŏŭäëïöüÿ', 'aeiouyaeiouaeiouy'), 'æ', 'ae'), 'œ', 'oe'), '-')";

/** Each category's column, shared so heading counts match filters. */
export const DICTIONARY_COLUMNS: ReadonlyMap<string, DictionaryColumn> =
  new Map<string, DictionaryColumn>([
    [
      "adverb-type",
      { column: "adverb_type", table: "inflections", types: ["adverb"] },
    ],
    [
      "conjugation",
      { column: "conjugation", table: "inflections", types: ["verb"] },
    ],
    [
      "declension",
      {
        column: "declension",
        table: "inflections",
        types: ["noun", "adjective"],
      },
    ],
    [
      "degree",
      {
        column: "degree",
        table: "inflections",
        types: ["adjective", "adverb"],
      },
    ],
    ["first-letter", { column: "first_letter", table: "lexemes" }],
    ["frequency", { column: "band", table: "ranks" }],
    ["gender", { column: "gender", table: "inflections", types: ["noun"] }],
    ["part-of-speech", { column: "part_of_speech", table: "lexemes" }],
    [
      "preposition-case",
      { column: "case", table: "inflections", types: ["preposition"] },
    ],
  ]);

/** How each table beside `lexemes` is joined to it. */
export const DICTIONARY_JOINS: Readonly<
  Record<Exclude<DictionaryTable, "lexemes">, string>
> = {
  inflections:
    "left join inflections as inflections on inflections.lexeme_id = lexemes.id",
  // Ties share the better rank; an unused lemma has no band.
  ranks: `left join (select id, case when frequency = 0 then null when place <= 100 then 'top-100' when place <= 1000 then '101-to-1000' when place <= 5000 then '1001-to-5000' when place <= 10000 then '5001-to-10000' else 'rarer' end as "band" from (select id, frequency, rank() over (order by frequency desc) as place from lexemes where deleted_at is null) as ordered) as ranks on ranks.id = lexemes.id`,
};

/** The lemmas a query may match, deleted ones left out. */
export const LIVE_LEXEMES =
  "(select * from lexemes where deleted_at is null) as lexemes";
