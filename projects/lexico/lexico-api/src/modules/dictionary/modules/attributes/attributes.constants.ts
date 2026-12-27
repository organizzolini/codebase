import { ConditionOperator, QueryStrip } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import { QUERY_SQL_OTHER } from "@codebase/persistence";

import type { DictionaryAttributeEntity } from "./attributes.entities";
import type {
  DictionaryAttributeDefinition,
  DictionaryOptionDefinition,
} from "./attributes.types";
import type { GraphQLData } from "@codebase/interface";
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

/** How a text filter may compare, the default first. */
const TEXT_OPERATORS: readonly ConditionOperator[] = [
  ConditionOperator.MATCHES,
  ConditionOperator.IS,
  ConditionOperator.STARTS_WITH,
  ConditionOperator.CONTAINS,
  ConditionOperator.SIMILAR_TO,
];

/** The groups the attributes are listed under. */
const ROOTS = [
  { name: "Word", note: "What kind of word it is", slug: "word" },
  { name: "Inflection", note: "How it changes", slug: "inflections" },
  { name: "Usage", note: "How it is used", slug: "usage" },
  { name: "Text", note: "What is written of it", slug: "texts" },
];

/** A row, allowing what its strips offer. */
const rowOf = (
  { name, note = "", slug }: { name: string; note?: string; slug: string },
  strips: QueryStrip[],
  facts: Partial<GraphQLData<DictionaryAttributeEntity>> = {},
): GraphQLData<DictionaryAttributeEntity> => ({
  groupingSteps: [],
  implies: [],
  isDisabled: false,
  isFilterable: strips.includes(QueryStrip.FILTER),
  isFilteringRequired: false,
  isGroupable: strips.includes(QueryStrip.GROUP),
  isGroupingDefault: false,
  isGroupingRequired: false,
  isMultivalued: false,
  isNumeric: false,
  isSelectable: strips.includes(QueryStrip.SELECT),
  isSelectingDefault: false,
  isSortable: strips.includes(QueryStrip.SORT),
  isSortingDefault: false,
  operators: [],
  parent: null,
  parents: [],
  searchOperator: null,
  valueType: null,
  ...facts,
  isDiscrete: facts.valueType === AttributeValueType.CATEGORY,
  name,
  note,
  slug,
  strips,
});

// 🔑 Public Constants

/** The heading of lemmas without a value: reserved, never an option. */
export const OTHER_HEADING: DictionaryOptionDefinition = {
  name: "Other",
  slug: QUERY_SQL_OTHER,
  value: "",
};

/** Every attribute, in menu order, under its root. */
export const DICTIONARY_ATTRIBUTES: readonly DictionaryAttributeDefinition[] = [
  {
    name: "First letter",
    note: "Ignoring macrons and case",
    options: FIRST_LETTERS,
    root: "word",
    slug: "first-letter",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Part of speech",
    note: "The kind of word",
    options: PARTS_OF_SPEECH,
    root: "word",
    slug: "part-of-speech",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Frequency",
    note: "How often the library uses it",
    options: FREQUENCY_BANDS,
    root: "word",
    slug: "frequency",
    strips: [
      QueryStrip.FILTER,
      QueryStrip.GROUP,
      QueryStrip.SELECT,
      QueryStrip.SORT,
    ],
  },
  {
    name: "Declension",
    note: "How a noun or adjective changes",
    options: DECLENSIONS,
    root: "inflections",
    slug: "declension",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Conjugation",
    note: "How a verb changes",
    options: CONJUGATIONS,
    root: "inflections",
    slug: "conjugation",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Gender",
    note: "Of a noun",
    options: GENDERS,
    root: "inflections",
    slug: "gender",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Degree",
    note: "Of comparison, for adjectives and adverbs",
    options: DEGREES,
    root: "inflections",
    slug: "degree",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Adverb type",
    note: "What an adverb does",
    options: ADVERB_TYPES,
    root: "usage",
    slug: "adverb-type",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    name: "Preposition case",
    note: "The case a preposition takes",
    options: PREPOSITION_CASES,
    root: "usage",
    slug: "preposition-case",
    strips: [QueryStrip.FILTER, QueryStrip.GROUP],
  },
  {
    isSortingDefault: true,
    name: "Lemma",
    note: "The dictionary headword",
    root: "texts",
    searchOperator: ConditionOperator.STARTS_WITH,
    slug: "lemma",
    strips: [QueryStrip.FILTER, QueryStrip.SORT],
  },
  {
    name: "Translation",
    note: "The English meaning",
    root: "texts",
    searchOperator: ConditionOperator.CONTAINS,
    slug: "translation",
    strips: [QueryStrip.FILTER],
  },
  {
    name: "Forms",
    note: "Any inflected form",
    root: "texts",
    searchOperator: ConditionOperator.IS,
    slug: "forms",
    strips: [QueryStrip.FILTER],
  },
  {
    name: "Any text",
    note: "Lemma, forms and translation",
    root: "texts",
    searchOperator: ConditionOperator.SIMILAR_TO,
    slug: "text",
    strips: [QueryStrip.FILTER],
  },
  {
    isSelectingDefault: true,
    name: "Principal parts",
    note: "The forms to learn it by",
    root: "inflections",
    slug: "principal-parts",
    strips: [QueryStrip.SELECT],
  },
  {
    isSelectingDefault: true,
    name: "Translations",
    note: "What it means in English",
    root: "texts",
    slug: "translations",
    strips: [QueryStrip.SELECT],
  },
  {
    name: "Etymology",
    note: "Where the word comes from",
    root: "texts",
    slug: "etymology",
    strips: [QueryStrip.SELECT],
  },
  {
    name: "Pronunciation",
    note: "How to say it",
    root: "texts",
    slug: "pronunciation",
    strips: [QueryStrip.SELECT],
  },
  {
    isSelectingDefault: true,
    name: "Inflection",
    note: "Declension, conjugation and the like",
    root: "inflections",
    slug: "inflection",
    strips: [QueryStrip.SELECT],
  },
  {
    name: "Forms",
    note: "Its table of inflected forms",
    root: "inflections",
    slug: "inflected-forms",
    strips: [QueryStrip.SELECT],
  },
];

/** Every root, then every attribute, then every value. */
export const ATTRIBUTE_ROWS: readonly GraphQLData<DictionaryAttributeEntity>[] =
  [
    ...ROOTS.map((root) => rowOf(root, [])),
    ...DICTIONARY_ATTRIBUTES.map((attribute) => {
      const { options, root, strips } = attribute;
      const siblings = DICTIONARY_ATTRIBUTES.filter(
        (candidate) => candidate.root === root,
      );
      const textOperators = strips.includes(QueryStrip.FILTER)
        ? [...TEXT_OPERATORS]
        : [];

      return rowOf(attribute, strips, {
        isSelectingDefault: attribute.isSelectingDefault === true,
        isSortingDefault: attribute.isSortingDefault === true,
        operators: options
          ? [ConditionOperator.IS, ConditionOperator.ANY]
          : textOperators,
        parents: [{ order: siblings.indexOf(attribute) + 1, slug: root }],
        searchOperator: attribute.searchOperator ?? null,
        valueType: options
          ? AttributeValueType.CATEGORY
          : AttributeValueType.TEXT,
      });
    }),
    ...DICTIONARY_ATTRIBUTES.flatMap(({ options = [], slug }) =>
      options.map((option, index) =>
        rowOf(option, [QueryStrip.FILTER], {
          parent: slug,
          parents: [{ order: index + 1, slug }],
        }),
      ),
    ),
  ];
