import { ConditionOperator, QueryStrip } from "@codebase/interface";
import { QUERY_SQL_OTHER } from "@codebase/persistence";

import type {
  DictionaryAttributeDefinition,
  DictionaryOptionDefinition,
} from "./catalog.types";
import type {
  AdjectiveDeclension,
  AdjectiveDegree,
  AdverbDegree,
  AdverbFunctionType,
  NounDeclension,
  NounGender,
  PartOfSpeech,
  PrepositionCase,
  VerbConjugation,
} from "@codebase/lexico-db";

// 🔐 Private Constants

const FIRST_LETTERS = Array.from({ length: 26 }, (_, index) => {
  const letter = String.fromCodePoint(97 + index);

  return { name: letter.toUpperCase(), slug: letter, value: letter };
});

const PARTS_OF_SPEECH: readonly DictionaryOptionDefinition<PartOfSpeech>[] = [
  { name: "Noun", slug: "noun", value: "noun" },
  { name: "Verb", slug: "verb", value: "verb" },
  { name: "Adjective", slug: "adjective", value: "adjective" },
  { name: "Adverb", slug: "adverb", value: "adverb" },
  { name: "Pronoun", slug: "pronoun", value: "pronoun" },
  { name: "Preposition", slug: "preposition", value: "preposition" },
  { name: "Conjunction", slug: "conjunction", value: "conjunction" },
  { name: "Interjection", slug: "interjection", value: "interjection" },
  { name: "Numeral", slug: "numeral", value: "numeral" },
  { name: "Participle", slug: "participle", value: "participle" },
  { name: "Particle", slug: "particle", value: "particle" },
  { name: "Determiner", slug: "determiner", value: "determiner" },
  { name: "Proper noun", slug: "proper-noun", value: "properNoun" },
  { name: "Phrase", slug: "phrase", value: "phrase" },
  { name: "Idiom", slug: "idiom", value: "idiom" },
  { name: "Proverb", slug: "proverb", value: "proverb" },
  { name: "Abbreviation", slug: "abbreviation", value: "abbreviation" },
  { name: "Prefix", slug: "prefix", value: "prefix" },
  { name: "Suffix", slug: "suffix", value: "suffix" },
  { name: "Interfix", slug: "interfix", value: "interfix" },
  { name: "Circumfix", slug: "circumfix", value: "circumfix" },
  { name: "Inflection", slug: "inflected-word", value: "inflection" },
];

const DECLENSIONS: readonly DictionaryOptionDefinition<
  AdjectiveDeclension | NounDeclension
>[] = [
  { name: "First declension", slug: "first-declension", value: "first" },
  { name: "Second declension", slug: "second-declension", value: "second" },
  { name: "Third declension", slug: "third-declension", value: "third" },
  { name: "Fourth declension", slug: "fourth-declension", value: "fourth" },
  { name: "Fifth declension", slug: "fifth-declension", value: "fifth" },
  {
    name: "First and second declension",
    note: "Adjectives such as bonus, bona, bonum",
    slug: "first-and-second-declension",
    value: "first/second",
  },
];

const CONJUGATIONS: readonly DictionaryOptionDefinition<VerbConjugation>[] = [
  { name: "First conjugation", slug: "first-conjugation", value: "first" },
  { name: "Second conjugation", slug: "second-conjugation", value: "second" },
  { name: "Third conjugation", slug: "third-conjugation", value: "third" },
  {
    name: "Third conjugation -io",
    slug: "third-io-conjugation",
    value: "third-io",
  },
  { name: "Fourth conjugation", slug: "fourth-conjugation", value: "fourth" },
];

const GENDERS: readonly DictionaryOptionDefinition<NounGender>[] = [
  { name: "Masculine", slug: "masculine", value: "masculine" },
  { name: "Feminine", slug: "feminine", value: "feminine" },
  { name: "Neuter", slug: "neuter", value: "neuter" },
  {
    name: "Masculine or feminine",
    slug: "masculine-or-feminine",
    value: "masc/fem",
  },
];

const DEGREES: readonly DictionaryOptionDefinition<
  AdjectiveDegree | AdverbDegree
>[] = [
  { name: "Positive", slug: "positive", value: "positive" },
  { name: "Comparative", slug: "comparative", value: "comparative" },
  { name: "Superlative", slug: "superlative", value: "superlative" },
];

const ADVERB_TYPES: readonly DictionaryOptionDefinition<AdverbFunctionType>[] =
  [
    { name: "Descriptive", slug: "descriptive", value: "descriptive" },
    { name: "Conjunctional", slug: "conjunctional", value: "conjunctional" },
  ];

const PREPOSITION_CASES: readonly DictionaryOptionDefinition<PrepositionCase>[] =
  [
    { name: "Accusative", slug: "accusative", value: "accusative" },
    { name: "Ablative", slug: "ablative", value: "ablative" },
  ];

/** Bands of frequency rank, ties sharing the better one. */
const FREQUENCY_BANDS: readonly DictionaryOptionDefinition[] = [
  { name: "Top 100", slug: "top-100", value: "top-100" },
  { name: "101 to 1,000", slug: "101-to-1000", value: "101-to-1000" },
  { name: "1,001 to 5,000", slug: "1001-to-5000", value: "1001-to-5000" },
  { name: "5,001 to 10,000", slug: "5001-to-10000", value: "5001-to-10000" },
  { name: "Rarer", slug: "rarer", value: "rarer" },
];

// 🔑 Public Constants

/** The heading of lemmas without a value: reserved, never an option. */
export const OTHER_HEADING: DictionaryOptionDefinition = {
  name: "Other",
  slug: QUERY_SQL_OTHER,
  value: "",
};

/** How a text filter may compare, the default first. */
export const TEXT_OPERATORS: readonly ConditionOperator[] = [
  ConditionOperator.MATCHES,
  ConditionOperator.IS,
  ConditionOperator.STARTS_WITH,
  ConditionOperator.CONTAINS,
  ConditionOperator.SIMILAR_TO,
];

/** Everything the dictionary query can name. */
export const DICTIONARY_ATTRIBUTES: readonly DictionaryAttributeDefinition[] = [
  {
    name: "First letter",
    note: "Ignoring macrons and case",
    options: FIRST_LETTERS,
    slug: "first-letter",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Part of speech",
    note: "The kind of word",
    options: PARTS_OF_SPEECH,
    slug: "part-of-speech",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Declension",
    note: "How a noun or adjective changes",
    options: DECLENSIONS,
    slug: "declension",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Conjugation",
    note: "How a verb changes",
    options: CONJUGATIONS,
    slug: "conjugation",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Gender",
    note: "Of a noun",
    options: GENDERS,
    slug: "gender",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Degree",
    note: "Of comparison, for adjectives and adverbs",
    options: DEGREES,
    slug: "degree",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Adverb type",
    note: "What an adverb does",
    options: ADVERB_TYPES,
    slug: "adverb-type",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Preposition case",
    note: "The case a preposition takes",
    options: PREPOSITION_CASES,
    slug: "preposition-case",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Frequency",
    note: "How often the library uses it",
    options: FREQUENCY_BANDS,
    slug: "frequency",
    strips: [
      QueryStrip.FILTER,
      QueryStrip.GROUP,
      QueryStrip.SELECT,
      QueryStrip.SORT,
    ],
  },
  {
    name: "Lemma",
    note: "The dictionary headword",
    slug: "lemma",
    strips: [QueryStrip.FILTER],
  },
  {
    name: "Forms",
    note: "Any inflected form",
    slug: "forms",
    strips: [QueryStrip.FILTER],
  },
  {
    name: "Translation",
    note: "The English meaning",
    slug: "translation",
    strips: [QueryStrip.FILTER],
  },
  {
    name: "Any text",
    note: "Lemma, forms and translation",
    slug: "text",
    strips: [QueryStrip.FILTER],
  },
  {
    name: "Principal parts",
    note: "The forms to learn it by",
    slug: "principal-parts",
    strips: [QueryStrip.SELECT],
  },
  {
    name: "Translations",
    note: "What it means in English",
    slug: "translations",
    strips: [QueryStrip.SELECT],
  },
  {
    name: "Etymology",
    note: "Where the word comes from",
    slug: "etymology",
    strips: [QueryStrip.SELECT],
  },
  {
    name: "Pronunciation",
    note: "How to say it",
    slug: "pronunciation",
    strips: [QueryStrip.SELECT],
  },
  {
    name: "Forms",
    note: "Its table of inflected forms",
    slug: "inflected-forms",
    strips: [QueryStrip.SELECT],
  },
  {
    name: "Inflection",
    note: "Declension, conjugation and the like",
    slug: "inflection",
    strips: [QueryStrip.SELECT],
  },
];

/** How a dictionary query may sort, the default first. */
export const DICTIONARY_SORTS = [
  { name: "Alphabetical", note: "By lemma, from A", slug: "alphabetical" },
  { name: "Frequency", note: "By use in the library", slug: "frequency" },
  {
    name: "Relevance",
    note: "By how well a search matches",
    slug: "relevance",
  },
  { name: "Count", note: "Headings by how many lemmas", slug: "count" },
] as const;
