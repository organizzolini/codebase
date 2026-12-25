import { HttpResponse } from "msw";

import { serveGraphqlApi } from "@codebase/interface/testing";

import {
  ConditionOperator,
  DictionaryCatalogDocument,
  DictionaryLemmasDocument,
  DictionaryLevelDocument,
  LexemeCardDocument,
  QueryStrip,
  SearchMatchSource,
} from "../src/graphql/generated/operations";

import { lexicoApi } from "./lexico-api";

import type {
  DictionaryCatalogQuery,
  DictionaryLemmasQuery,
  DictionaryLemmasQueryVariables,
  DictionaryLevelQueryVariables,
} from "../src/graphql/generated/operations";

/** An attribute as the catalog lists it. */
type Attribute =
  DictionaryCatalogQuery["dictionaryCatalog"]["attributes"][number];

/** A lemma as a page lists it. */
type Lemma = DictionaryLemmasQuery["dictionaryLemmas"]["lemmas"][number];

const { Filter, Group, Select, Sort } = QueryStrip;

/** An attribute of the fixture's catalog. */
function attribute(
  slug: string,
  name: string,
  strips: QueryStrip[],
  options: string[] = [],
): Attribute {
  return {
    isDiscrete: options.length > 0,
    name,
    note: "",
    operators:
      options.length > 0
        ? [ConditionOperator.Is]
        : strips.includes(Filter)
          ? [
              ConditionOperator.Matches,
              ConditionOperator.Is,
              ConditionOperator.StartsWith,
              ConditionOperator.Contains,
              ConditionOperator.SimilarTo,
            ]
          : [],
    options: options.map((option) => ({
      name: `${option.charAt(0).toUpperCase()}${option.slice(1)}`,
      note: null,
      slug: option,
    })),
    slug,
    strips,
  };
}

/** The catalog the fixture serves. */
export const DICTIONARY_CATALOG: DictionaryCatalogQuery["dictionaryCatalog"] = {
  attributes: [
    attribute(
      "part-of-speech",
      "Part of speech",
      [Filter, Group],
      ["noun", "verb"],
    ),
    attribute("gender", "Gender", [Filter, Group], ["feminine"]),
    attribute("first-letter", "First letter", [Filter, Group], ["a", "r"]),
    attribute(
      "frequency",
      "Frequency",
      [Filter, Group, Select, Sort],
      ["rarer"],
    ),
    attribute("lemma", "Lemma", [Filter]),
    attribute("forms", "Forms", [Filter]),
    attribute("translation", "Translation", [Filter]),
    attribute("text", "Any text", [Filter]),
    attribute("principal-parts", "Principal parts", [Select]),
    attribute("translations", "Translations", [Select]),
    attribute("etymology", "Etymology", [Select]),
    attribute("pronunciation", "Pronunciation", [Select]),
    attribute("inflected-forms", "Forms", [Select]),
    attribute("inflection", "Inflection", [Select]),
  ],
  limits: {
    filterNodes: 64,
    groupingFilters: 16,
    groupingLevels: 8,
    selectingAttributes: 128,
    sortingLevels: 8,
  },
  sorts: ["Alphabetical", "Frequency", "Relevance", "Count"].map((name) => ({
    name,
    note: null,
    slug: name.toLowerCase(),
  })),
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
    lexicoApi.query(DictionaryCatalogDocument, () =>
      failure
        ? toError()
        : HttpResponse.json({
            data: { dictionaryCatalog: DICTIONARY_CATALOG },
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
