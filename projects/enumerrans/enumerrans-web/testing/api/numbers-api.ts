import { HttpResponse } from "msw";

import { serveGraphqlApi } from "@codebase/interface/testing";
import { expandLevels } from "@codebase/presentation";

import {
  AttributesDocument,
  LevelDocument,
  NumberAttributesDocument,
  NumberDocument,
  NumbersDocument,
} from "../../src/graphql/generated/operations";

import { enumerransApi } from "./enumerrans-api";
import { TAG_ATTRIBUTES, toRow } from "./tag-graph";

import type {
  AttributesQuery,
  LevelQueryVariables,
  NumberQuery,
  NumberQueryVariables,
} from "../../src/graphql/generated/operations";
import type { FixtureAttribute } from "./tag-graph";

/** A mock API: its reads, and a way to fail them. */
export interface NumbersApi {
  /** How many times the attributes were read. */
  attributeRequests: number;
  /** Answers the reads of levels and numbers with the error, not the attributes'. */
  fail: (message: string, code: string) => void;
  /** Answers the attributes' read with the error. */
  failAttributes: (message: string, code: string) => void;
  /** Answers the number read with the error, not the attributes'. */
  failNumber: (message: string, code: string) => void;
  /** How many headings a group holds, paged as asked, over its usual two. */
  headingCounts: Partial<Record<string, number>>;
  /** Holds the reads of levels and numbers until released. */
  hold: () => () => void;
  levelRequests: PathRead[];
  /** The API's limits. */
  limits: AttributesQuery["attributes"]["limits"];
  numberRequests: NumberQueryVariables[];
  numbersRequests: PathRead[];
  /** Answers the reads of levels and numbers again. */
  recover: () => void;
  /** The totals the levels' and the numbers' page infos report; change them to page. */
  totals: { level: number; numbers: number };
}

/** One path's read of a level or of numbers. */
type PathRead = Omit<LevelQueryVariables, "paths">;

/** A number attribute, citing the sequences named. */
function field(
  slug: string,
  name: string,
  facts: Partial<FixtureAttribute>,
): FixtureAttribute {
  return toRow(slug, name, {
    groupingSteps: [],
    isFilterable: true,
    isGroupable: (facts.groupingSteps?.length ?? 0) > 0,
    isMultivalued: false,
    isSelectable: true,
    isSortable: true,
    operators: [
      "IS",
      "BETWEEN",
      "AT_LEAST",
      "AT_MOST",
      "GREATER_THAN",
      "LESS_THAN",
      "ANY",
    ],
    parents: [{ order: 1, slug: "number" }],
    valueType: "NUMBER",
    ...facts,
  });
}

/** Roots, attributes, values, three numbers, two steps and one metric. */
export const FIXTURE_ATTRIBUTES: Omit<
  AttributesQuery["attributes"],
  "attributes"
> & {
  attributes: FixtureAttribute[];
} = {
  attributes: [
    ...TAG_ATTRIBUTES,
    field("digit-sum", "Digit sum", {
      groupingSteps: [
        {
          buckets: [
            { name: "even", slug: "even" },
            { name: "odd", slug: "odd" },
          ],
          name: "Parity",
          slug: "parity",
        },
        {
          buckets: [
            { name: "small", slug: "small" },
            { name: "large", slug: "large" },
          ],
          name: "Size",
          slug: "size",
        },
      ],
      note: "The sum of its digits.",
      oeis: ["A007953"],
    }),
    field("divisor-count", "Divisor count", {
      isSelectingDefault: true,
      note: "How many divisors it has.",
    }),
    field("divisor-sum", "Divisor sum", { isSelectingDefault: true }),
    field("aliquot-sum", "Aliquot sum", { isSelectingDefault: true }),
    field("repetend-length", "Repetend length", {
      note: "The digits that repeat in 1/n, when it has a repetend.",
    }),
  ],
  limits: {
    filterNodes: 256,
    groupingLevels: 8,
    selectingAttributes: 128,
    sortingLevels: 8,
  },
  metrics: [{ name: "Mean digit sum", note: "", slug: "mean-digit-sum" }],
};

// Each chain is walked with enumerrans-core's aliquotSum; 138's leaves the stored range at 10746.
/** Pages the fixture serves, by number. */
export const FIXTURE_NUMBERS: Readonly<Record<number, NumberQuery["number"]>> =
  {
    12: {
      divisors: [1, 2, 3, 4, 6, 12],
      fields: [
        { slug: "digit-sum", value: 3 },
        { slug: "divisor-count", value: 6 },
        { slug: "divisor-sum", value: 28 },
        { slug: "aliquot-sum", value: 16 },
        { slug: "repetend-length", value: null },
      ],
      partners: [],
      sequences: [
        {
          ending: "missing",
          kind: "aliquot",
          terms: [12, 16, 15, 9, 4, 3, 1],
        },
      ],
      tags: ["composite", "abundant"],
      value: 12,
    },
    138: {
      divisors: [1, 2, 3, 6, 23, 46, 69, 138],
      fields: [
        { slug: "digit-sum", value: 12 },
        { slug: "divisor-count", value: 8 },
        { slug: "divisor-sum", value: 288 },
        { slug: "aliquot-sum", value: 150 },
        { slug: "repetend-length", value: null },
      ],
      partners: [],
      sequences: [
        {
          ending: "beyond-range",
          kind: "aliquot",
          terms: [
            138, 150, 222, 234, 312, 528, 960, 2088, 3762, 5598, 6570, 10746,
          ],
        },
      ],
      tags: ["composite", "abundant"],
      value: 138,
    },
    220: {
      divisors: [1, 2, 4, 5, 10, 11, 20, 22, 44, 55, 110, 220],
      fields: [
        { slug: "digit-sum", value: 4 },
        { slug: "divisor-count", value: 12 },
        { slug: "divisor-sum", value: 504 },
        { slug: "aliquot-sum", value: 284 },
        { slug: "repetend-length", value: null },
      ],
      partners: [284],
      sequences: [
        { ending: "repeat", kind: "aliquot", terms: [220, 284, 220] },
      ],
      tags: ["composite", "amicable"],
      value: 220,
    },
    284: {
      divisors: [1, 2, 4, 71, 142, 284],
      fields: [
        { slug: "digit-sum", value: 14 },
        { slug: "divisor-count", value: 6 },
        { slug: "divisor-sum", value: 504 },
        { slug: "aliquot-sum", value: 220 },
        { slug: "repetend-length", value: null },
      ],
      partners: [220],
      sequences: [
        { ending: "repeat", kind: "aliquot", terms: [284, 220, 284] },
      ],
      tags: ["composite"],
      value: 284,
    },
  };

/** The headings each group's level holds, as `group/filter`. */
const HEADINGS: Readonly<Record<string, readonly string[]>> = {
  "aliquot-fate": ["terminates", "in-a-loop"],
  "aliquot-length-by-10": ["0"],
  parity: ["even", "odd"],
  "perfection-type": ["near-misses", "other"],
  size: ["large", "small"],
};

/** Serves the fixture attributes, levels, numbers and number pages, and returns a handle to watch the reads. */
export function serveNumbersApi(): NumbersApi {
  let failure: undefined | { code: string; message: string };
  let attributesFailure: undefined | { code: string; message: string };
  let numberFailure: undefined | { code: string; message: string };
  let gate = Promise.resolve();
  const api: NumbersApi = {
    attributeRequests: 0,
    fail: (message, code) => {
      failure = { code, message };
    },
    failAttributes: (message, code) => {
      attributesFailure = { code, message };
    },
    failNumber: (message, code) => {
      numberFailure = { code, message };
    },
    headingCounts: {},
    hold: () => {
      let release: () => void = () => {};

      gate = new Promise((resolve) => {
        release = () => {
          resolve(undefined);
        };
      });

      return release;
    },
    levelRequests: [],
    limits: FIXTURE_ATTRIBUTES.limits,
    numberRequests: [],
    numbersRequests: [],
    recover: () => {
      failure = undefined;
    },
    totals: { level: 2, numbers: 3 },
  };

  /** The error response a failing API answers with. */
  const refuse = (cause = failure): Response =>
    HttpResponse.json({
      errors: [
        {
          extensions: { code: cause?.code },
          message: cause?.message,
        },
      ],
    });

  serveGraphqlApi(
    enumerransApi.query(AttributesDocument, () => {
      api.attributeRequests += 1;

      return attributesFailure === undefined
        ? HttpResponse.json({
            data: {
              attributes: { ...FIXTURE_ATTRIBUTES, limits: api.limits },
            },
          })
        : refuse(attributesFailure);
    }),
    enumerransApi.query(NumberAttributesDocument, () =>
      HttpResponse.json({
        data: {
          attributes: {
            attributes: FIXTURE_ATTRIBUTES.attributes.map(
              ({ name, note, slug, valueType }) => ({
                name,
                note,
                slug,
                valueType,
              }),
            ),
          },
        },
      }),
    ),
    enumerransApi.query(LevelDocument, async ({ variables }) => {
      const reads = toReads(variables);
      api.levelRequests.push(...reads);
      await gate;

      return failure === undefined
        ? HttpResponse.json({
            data: {
              numbersByPath: reads.map(({ query }) => {
                // Like the API, a root is the levels of its groupable attributes.
                const levels = expandLevels(
                  FIXTURE_ATTRIBUTES.attributes,
                  query.grouping?.levels ?? [],
                );
                const group = levels[query.path?.length ?? 0] ?? "";
                const count = api.headingCounts[group];
                const { page, size } = query.pagination;
                const filters =
                  count === undefined
                    ? (HEADINGS[group] ?? [])
                    : Array.from(
                        { length: count },
                        (_, index) => `h${index}`,
                      ).slice((page - 1) * size, page * size);

                return {
                  groups: {
                    headings: filters.map((filter, index) => ({
                      count: 5 - index,
                      filter: `${group}/${filter}`,
                      metrics: [],
                      name: filter,
                      note: null,
                    })),
                    pageInfo: {
                      page: query.pagination.page,
                      size: query.pagination.size,
                      total: count ?? api.totals.level,
                    },
                  },
                };
              }),
            },
          })
        : refuse();
    }),
    enumerransApi.query(NumberDocument, ({ variables }) => {
      api.numberRequests.push(variables);

      const page = FIXTURE_NUMBERS[variables.value];

      return numberFailure === undefined && page !== undefined
        ? HttpResponse.json({ data: { number: page } })
        : refuse(
            numberFailure ?? {
              code: "NOT_FOUND",
              message: `No number is ${variables.value}.`,
            },
          );
    }),
    enumerransApi.query(NumbersDocument, async ({ variables }) => {
      const reads = toReads(variables);
      api.numbersRequests.push(...reads);
      await gate;
      return failure === undefined
        ? HttpResponse.json({
            data: {
              numbersByPath: reads.map((read) => {
                const { pagination } = read.query;
                // Each page holds its own numbers: 2 to 4, then 102 to 104.
                const offset = (pagination.page - 1) * 100;

                return {
                  numbers: [2, 3, 4]
                    .map((digit) => digit + offset)
                    .map((value) => ({
                      fields: selected(read, "fields").map((slug) => ({
                        slug,
                        value: value * 2,
                      })),
                      // Like the API, a selection naming no tag returns none.
                      tags:
                        value % 100 === 4 || selected(read, "tags").length === 0
                          ? []
                          : ["prime"],
                      value,
                    })),
                  pageInfo: {
                    page: pagination.page,
                    size: pagination.size,
                    total: api.totals.numbers,
                  },
                };
              }),
            },
          })
        : refuse();
    }),
  );

  return api;
}

/** The selected slugs that are fields, or else tags, as the API sorts them. */
function selected({ query }: PathRead, kind: "fields" | "tags"): string[] {
  return (query.selecting?.attributes ?? []).filter(
    (slug) =>
      TAG_ATTRIBUTES.some((tag) => tag.slug === slug) === (kind === "tags"),
  );
}

/** The read of each path, as the API splits them; the top's names no path. */
function toReads({ paths, query, ...asked }: LevelQueryVariables): PathRead[] {
  return [paths].flat().map((path) => ({
    ...asked,
    query: path.length === 0 ? query : { ...query, path: [path].flat() },
  }));
}
