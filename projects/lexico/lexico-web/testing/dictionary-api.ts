import { HttpResponse } from "msw";

import { serveGraphqlApi } from "@codebase/interface/testing";
import { expandLevels } from "@codebase/presentation";

import {
  AttributesDocument,
  AttributeValueType,
  ConditionOperator,
  DictionaryLemmasDocument,
  DictionaryLevelDocument,
  LexemeCardDocument,
  SearchMatchSource,
} from "../src/graphql/generated/operations";

import { lexicoApi } from "./lexico-api";

import type {
  AttributesQuery,
  DictionaryLemmasQuery,
  DictionaryLevelQueryVariables,
} from "../src/graphql/generated/operations";

/** A root, attribute or value as the API lists it. */
type Attribute = AttributesQuery["attributes"]["attributes"][number];

/** A lemma as a page lists it. */
type Lemma =
  DictionaryLemmasQuery["dictionaryLemmasByPath"][number]["lemmas"][number];

/** One path's read of a level or of lemmas. */
type PathRead = Omit<DictionaryLevelQueryVariables, "paths">;

/** What an attribute may be picked for. */
type Use = "filter" | "group" | "select" | "sort";

/** The operators of a text filter. */
const TEXT_OPERATORS = [
  ConditionOperator.Matches,
  ConditionOperator.Is,
  ConditionOperator.StartsWith,
  ConditionOperator.Contains,
  ConditionOperator.SimilarTo,
];

/** What makes an attribute one with values. */
const CATEGORY: Partial<Attribute> = {
  operators: [ConditionOperator.Is, ConditionOperator.Any],
  valueType: AttributeValueType.Category,
};

/** An attribute under a root: text unless its facts say otherwise. */
function attribute(
  [parent, order]: [string, number],
  slug: string,
  name: string,
  uses: Use[],
  facts: Partial<Attribute> = {},
): Attribute {
  return row(slug, name, {
    isFilterable: uses.includes("filter"),
    isGroupable: uses.includes("group"),
    isSelectable: uses.includes("select"),
    isSortable: uses.includes("sort"),
    operators: uses.includes("filter") ? TEXT_OPERATORS : [],
    parents: [{ order, slug: parent }],
    valueType: AttributeValueType.Text,
    ...facts,
  });
}

/** A row that may be picked for nothing, unless its facts say otherwise. */
function row(
  slug: string,
  name: string,
  facts: Partial<Attribute> = {},
): Attribute {
  return {
    isDisabled: false,
    isFilterable: false,
    isFilteringRequired: false,
    isGroupable: false,
    isMultivalued: false,
    isSelectable: false,
    isSelectingDefault: false,
    isSortable: false,
    isSortingDefault: false,
    name,
    note: "",
    operators: [],
    parents: [],
    searchOperator: null,
    slug,
    valueType: null,
    ...facts,
  };
}

/** A name that is the slug with a capital. */
function toName(slug: string): string {
  return `${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
}

/** An attribute's values, in order. */
function values(parent: string, ...slugs: string[]): Attribute[] {
  return slugs.map((slug, index) =>
    row(slug, toName(slug), {
      isFilterable: true,
      parents: [{ order: index + 1, slug: parent }],
    }),
  );
}

/** The attributes the fixture serves. */
export const DICTIONARY_ATTRIBUTES: AttributesQuery["attributes"] = {
  attributes: [
    row("word", "Word"),
    row("inflections", "Inflection"),
    row("texts", "Text"),
    attribute(
      ["word", 1],
      "first-letter",
      "First letter",
      ["filter", "group"],
      CATEGORY,
    ),
    attribute(
      ["word", 2],
      "part-of-speech",
      "Part of speech",
      ["filter", "group"],
      CATEGORY,
    ),
    attribute(
      ["word", 3],
      "frequency",
      "Frequency",
      ["filter", "group", "select", "sort"],
      CATEGORY,
    ),
    attribute(
      ["inflections", 2],
      "conjugation",
      "Conjugation",
      ["filter", "group"],
      CATEGORY,
    ),
    attribute(
      ["inflections", 3],
      "gender",
      "Gender",
      ["filter", "group"],
      CATEGORY,
    ),
    attribute(["texts", 1], "lemma", "Lemma", ["filter", "sort"], {
      isSortingDefault: true,
      searchOperator: ConditionOperator.StartsWith,
    }),
    attribute(["texts", 2], "translation", "Translation", ["filter"], {
      searchOperator: ConditionOperator.Contains,
    }),
    attribute(["texts", 3], "forms", "Forms", ["filter"], {
      searchOperator: ConditionOperator.Is,
    }),
    attribute(["texts", 4], "text", "Any text", ["filter"], {
      searchOperator: ConditionOperator.SimilarTo,
    }),
    attribute(
      ["inflections", 5],
      "principal-parts",
      "Principal parts",
      ["select"],
      {
        isSelectingDefault: true,
      },
    ),
    attribute(["texts", 5], "translations", "Translations", ["select"], {
      isSelectingDefault: true,
    }),
    attribute(["texts", 6], "etymology", "Etymology", ["select"]),
    attribute(["texts", 7], "pronunciation", "Pronunciation", ["select"]),
    attribute(["inflections", 6], "inflection", "Inflection", ["select"], {
      isSelectingDefault: true,
    }),
    attribute(["inflections", 7], "inflected-forms", "Forms", ["select"]),
    ...values("part-of-speech", "noun", "verb"),
    ...values("conjugation", "first-conjugation", "second-conjugation"),
    ...values("gender", "feminine"),
    ...values("first-letter", "a", "r"),
    ...values("frequency", "rarer"),
  ],
  limits: {
    filterNodes: 256,
    groupingLevels: 8,
    selectingAttributes: 128,
    sortingLevels: 8,
  },
};

/** A mock dictionary API: what it was asked, and its controls. */
export interface DictionaryApi {
  /** The attribute rows the API lists. */
  attributes: Attribute[];
  /** Answers every read with the error. */
  fail: (message: string, code: string) => void;
  /** The headings of each level, by its attribute. */
  headings: Record<string, readonly string[]>;
  /** Holds the next read, of attributes or lemmas, until released. */
  hold: () => () => void;
  lemmaRequests: PathRead[];
  /** What a page of lemmas holds. */
  lemmas: Lemma[];
  levelRequests: PathRead[];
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
  conjugation: ["first-conjugation", "other"],
  "first-letter": ["a", "r"],
  gender: ["feminine"],
  "part-of-speech": ["noun", "verb"],
};

/** Serves the dictionary reads. */
export function serveDictionaryApi(): DictionaryApi {
  let failure: undefined | { code: string; message: string };
  let held: Promise<void> | undefined;

  const api: DictionaryApi = {
    attributes: DICTIONARY_ATTRIBUTES.attributes,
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
  const waitForRelease = async (): Promise<void> => {
    const waiting = held;

    held = undefined;
    await waiting;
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
    lexicoApi.query(AttributesDocument, async () => {
      await waitForRelease();

      return failure
        ? toError()
        : HttpResponse.json({
            data: {
              attributes: {
                ...DICTIONARY_ATTRIBUTES,
                attributes: api.attributes,
              },
            },
          });
    }),
    lexicoApi.query(DictionaryLemmasDocument, async ({ variables }) => {
      const reads = toReads(variables);
      api.lemmaRequests.push(...reads);
      const { lemmas } = api;

      await waitForRelease();

      return failure
        ? toError()
        : HttpResponse.json({
            data: {
              dictionaryLemmasByPath: reads.map(() => ({
                lemmas,
                pageInfo: { total: lemmas.length },
              })),
            },
          });
    }),
    lexicoApi.query(DictionaryLevelDocument, ({ variables }) => {
      const reads = toReads(variables);
      api.levelRequests.push(...reads);

      return failure
        ? toError()
        : HttpResponse.json({
            data: {
              dictionaryLevelByPath: reads.map(({ query }) => {
                // As the API, a root in Group is the attributes it groups by.
                const levels = expandLevels(
                  api.attributes,
                  query.grouping?.levels ?? [],
                );
                const level = levels[query.path?.length ?? 0] ?? "";
                const headings = (api.headings[level] ?? []).map((option) => ({
                  count: 1,
                  filter: `${level}/${option}`,
                  metrics: [],
                  name: `${option.charAt(0).toUpperCase()}${option.slice(1)}`,
                }));

                return { headings, pageInfo: { total: headings.length } };
              }),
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

/** The read of each path, as the API splits them; the top's names no path. */
function toReads({ paths, query }: DictionaryLevelQueryVariables): PathRead[] {
  return [paths].flat().map((path) => ({
    query: path.length === 0 ? query : { ...query, path: [path].flat() },
  }));
}
