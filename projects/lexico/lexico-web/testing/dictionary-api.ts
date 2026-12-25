import { HttpResponse } from "msw";

import { serveGraphqlApi } from "@codebase/interface/testing";

import {
  AttributesDocument,
  AttributeValueType,
  ConditionOperator,
  DictionaryLemmasDocument,
  DictionaryLevelDocument,
  LexemeCardDocument,
  QueryStrip,
  SearchMatchSource,
} from "../src/graphql/generated/operations";

import { lexicoApi } from "./lexico-api";

import type {
  AttributesQuery,
  DictionaryLemmasQuery,
  DictionaryLemmasQueryVariables,
  DictionaryLevelQueryVariables,
} from "../src/graphql/generated/operations";

/** A root, attribute or value as the API lists it. */
type Attribute = AttributesQuery["attributes"]["attributes"][number];

/** A lemma as a page lists it. */
type Lemma = DictionaryLemmasQuery["dictionaryLemmas"]["lemmas"][number];

const { Filter, Group, Select, Sort } = QueryStrip;

/** The operators of a text filter. */
const TEXT_OPERATORS = [
  ConditionOperator.Matches,
  ConditionOperator.Is,
  ConditionOperator.StartsWith,
  ConditionOperator.Contains,
  ConditionOperator.SimilarTo,
];

/** An attribute under a root: a category when the fixture lists values. */
function attribute(
  [parent, order]: [string, number],
  slug: string,
  name: string,
  strips: QueryStrip[],
  isCategory = false,
): Attribute {
  const textOperators = strips.includes(Filter) ? TEXT_OPERATORS : [];

  return {
    name,
    note: "",
    operators: isCategory ? [ConditionOperator.Is] : textOperators,
    parents: [{ order, slug: parent }],
    slug,
    strips,
    valueType: isCategory
      ? AttributeValueType.Category
      : AttributeValueType.Text,
  };
}

/** A root, which only names a group. */
function root(slug: string, name: string): Attribute {
  return {
    name,
    note: "",
    operators: [],
    parents: [],
    slug,
    strips: [],
    valueType: null,
  };
}

/** A name that is the slug with a capital. */
function toName(slug: string): string {
  return `${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
}

/** An attribute's values, in order. */
function values(parent: string, ...slugs: string[]): Attribute[] {
  return slugs.map((slug, index) => ({
    name: toName(slug),
    note: "",
    operators: [],
    parents: [{ order: index + 1, slug: parent }],
    slug,
    strips: [Filter],
    valueType: null,
  }));
}

/** The attributes the fixture serves. */
export const DICTIONARY_ATTRIBUTES: AttributesQuery["attributes"] = {
  attributes: [
    root("word", "Word"),
    root("inflections", "Inflection"),
    root("texts", "Text"),
    attribute(
      ["word", 2],
      "part-of-speech",
      "Part of speech",
      [Filter, Group],
      true,
    ),
    attribute(["inflections", 3], "gender", "Gender", [Filter, Group], true),
    attribute(
      ["word", 1],
      "first-letter",
      "First letter",
      [Filter, Group],
      true,
    ),
    attribute(
      ["word", 3],
      "frequency",
      "Frequency",
      [Filter, Group, Select, Sort],
      true,
    ),
    attribute(["texts", 1], "lemma", "Lemma", [Filter, Sort]),
    attribute(["texts", 3], "forms", "Forms", [Filter]),
    attribute(["texts", 2], "translation", "Translation", [Filter]),
    attribute(["texts", 4], "text", "Any text", [Filter]),
    attribute(["inflections", 5], "principal-parts", "Principal parts", [
      Select,
    ]),
    attribute(["texts", 5], "translations", "Translations", [Select]),
    attribute(["texts", 6], "etymology", "Etymology", [Select]),
    attribute(["texts", 7], "pronunciation", "Pronunciation", [Select]),
    attribute(["inflections", 7], "inflected-forms", "Forms", [Select]),
    attribute(["inflections", 6], "inflection", "Inflection", [Select]),
    ...values("part-of-speech", "noun", "verb"),
    ...values("gender", "feminine"),
    ...values("first-letter", "a", "r"),
    ...values("frequency", "rarer"),
  ],
  limits: {
    filterNodes: 64,
    groupingFilters: 16,
    groupingLevels: 8,
    selectingAttributes: 128,
    sortingLevels: 8,
  },
};

/** A mock dictionary API: what it was asked, and its controls. */
export interface DictionaryApi {
  /** Answers every read with the error. */
  fail: (message: string, code: string) => void;
  /** The headings of each level, by its attribute. */
  headings: Record<string, readonly string[]>;
  /** Holds the next read of lemmas until released. */
  hold: () => () => void;
  lemmaRequests: DictionaryLemmasQueryVariables[];
  /** What a page of lemmas holds. */
  lemmas: Lemma[];
  levelRequests: DictionaryLevelQueryVariables[];
  /** Answers the reads again. */
  recover: () => void;
}

/** One lemma with every part, unless overridden. */
export function toLemma(lemma: string, parts: Partial<Lemma> = {}): Lemma {
  return {
    etymology: `${lemma} comes from somewhere`,
    frequency: 1234,
    id: lemma,
    inflection: { declension: "first", gender: "feminine" },
    lemma,
    match: null,
    partOfSpeech: "noun",
    principalParts: {
      edges: [{ node: { text: [lemma] } }, { node: { text: [`${lemma}e`] } }],
    },
    pronunciation: {
      edges: [{ node: { phonetic: `[${lemma}]`, variant: "classical" } }],
    },
    translations: { edges: [{ node: { data: `${lemma} means` } }] },
    ...parts,
  };
}

/** The headings of each level, by its attribute. */
const HEADINGS: Readonly<Record<string, readonly string[]>> = {
  "first-letter": ["a", "r"],
  gender: ["feminine"],
  "part-of-speech": ["noun", "verb"],
};

/** Serves the dictionary reads. */
export function serveDictionaryApi(): DictionaryApi {
  let failure: undefined | { code: string; message: string };
  let held: Promise<void> | undefined;

  const api: DictionaryApi = {
    fail: (message, code) => {
      failure = { code, message };
    },
    headings: { ...HEADINGS },
    hold: () => {
      let release = (): void => {};
      held = new Promise((resolve) => {
        release = resolve;
      });

      return release;
    },
    lemmaRequests: [],
    lemmas: [toLemma("rosa")],
    levelRequests: [],
    recover: () => {
      failure = undefined;
    },
  };
  const toError = (): Response =>
    HttpResponse.json({
      errors: [
        {
          extensions: { code: failure?.code },
          message: failure?.message,
        },
      ],
    });

  serveGraphqlApi(
    lexicoApi.query(AttributesDocument, () =>
      failure
        ? toError()
        : HttpResponse.json({
            data: { attributes: DICTIONARY_ATTRIBUTES },
          }),
    ),
    lexicoApi.query(DictionaryLemmasDocument, async ({ variables }) => {
      api.lemmaRequests.push(variables);
      const waiting = held;
      const { lemmas } = api;

      held = undefined;
      await waiting;

      return failure
        ? toError()
        : HttpResponse.json({
            data: {
              dictionaryLemmas: {
                lemmas,
                pageInfo: { total: lemmas.length },
              },
            },
          });
    }),
    lexicoApi.query(DictionaryLevelDocument, ({ variables }) => {
      api.levelRequests.push(variables);
      const { grouping, path = [] } = variables.query;
      const level = grouping?.levels[path?.length ?? 0] ?? "";
      const headings = (api.headings[level] ?? []).map((option) => ({
        count: 1,
        filter: `${level}/${option}`,
        metrics: [],
        name: `${option.charAt(0).toUpperCase()}${option.slice(1)}`,
      }));

      return failure
        ? toError()
        : HttpResponse.json({
            data: {
              dictionaryLevel: {
                headings,
                pageInfo: { total: headings.length },
              },
            },
          });
    }),
    lexicoApi.query(LexemeCardDocument, ({ variables }) =>
      HttpResponse.json({
        data: {
          lexeme: {
            etymology: null,
            id: variables.id,
            inflection: null,
            lemma: variables.id,
            partOfSpeech: "noun",
            principalParts: { edges: [] },
            pronunciations: { edges: [] },
            translations: { edges: [] },
            wordForms: {
              edges: [
                {
                  node: {
                    form: {
                      __typename: "NominalForm",
                      case: "genitive",
                      number: "plural",
                    },
                    id: "form-1",
                    word: `${variables.id}rum`,
                  },
                },
              ],
            },
          },
        },
      }),
    ),
  );

  return api;
}

/** A match of a similar word one edit away. */
export const FUZZY_MATCH = {
  distance: 1,
  enclitic: null,
  source: SearchMatchSource.Fuzzy,
};
