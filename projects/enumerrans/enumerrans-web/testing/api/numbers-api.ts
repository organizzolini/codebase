import { HttpResponse } from "msw";

import {
  CatalogDocument,
  LevelDocument,
  LimitsDocument,
  NumberDocument,
  NumbersDocument,
} from "../../src/graphql/generated/operations";

import { enumerransApi } from "./enumerrans-api";
import { serveGraphqlApi } from "./graphql-api";

import type {
  CatalogQuery,
  LevelQueryVariables,
  LimitsQuery,
  NumberQuery,
  NumberQueryVariables,
  NumbersQueryVariables,
} from "../../src/graphql/generated/operations";

/** A mock API: its reads, and a way to fail them. */
export interface NumbersApi {
  /** How many times the catalog was read. */
  catalogRequests: number;
  /** Answers the reads of levels and numbers with the error, not the catalog's. */
  fail: (message: string, code: string) => void;
  /** Answers the catalog's read with the error. */
  failCatalog: (message: string, code: string) => void;
  /** Answers the number read with the error, not the catalog's. */
  failNumber: (message: string, code: string) => void;
  /** How many headings a group holds, paged as asked, over its usual two. */
  headingCounts: Partial<Record<string, number>>;
  /** Holds the reads of levels and numbers until released. */
  hold: () => () => void;
  levelRequests: LevelQueryVariables[];
  /** The API's limits; absent, it knows of none. */
  limits: LimitsQuery["catalog"]["limits"] | undefined;
  numberRequests: NumberQueryVariables[];
  numbersRequests: NumbersQueryVariables[];
  /** Answers the reads of levels and numbers again. */
  recover: () => void;
  /** The totals the levels' and the numbers' page infos report; change them to page. */
  totals: { level: number; numbers: number };
}

/** The catalog the fixture serves: two groups, three fields, one metric. */
export const FIXTURE_CATALOG: CatalogQuery["catalog"] = {
  attributes: [
    {
      isDiscrete: true,
      isNumeric: false,
      name: "Parity",
      note: "",
      slug: "parity",
      strips: ["FILTER", "GROUP"],
    },
    {
      isDiscrete: true,
      isNumeric: false,
      name: "Size",
      note: "",
      slug: "size",
      strips: ["FILTER", "GROUP"],
    },
    {
      isDiscrete: false,
      isNumeric: true,
      name: "Digit sum",
      note: "The sum of its digits.",
      slug: "digit-sum",
      strips: ["FILTER", "SELECT", "SORT"],
    },
    {
      isDiscrete: false,
      isNumeric: true,
      name: "Divisor count",
      note: "How many divisors it has.",
      slug: "divisor-count",
      strips: ["FILTER", "SELECT", "SORT"],
    },
    {
      isDiscrete: false,
      isNumeric: true,
      name: "Repetend length",
      note: "The digits that repeat in 1/n, when it has a repetend.",
      slug: "repetend-length",
      strips: ["FILTER", "SELECT", "SORT"],
    },
    {
      isDiscrete: false,
      isNumeric: false,
      name: "Prime",
      note: "",
      slug: "prime",
      strips: ["SELECT"],
    },
    {
      isDiscrete: false,
      isNumeric: false,
      name: "Composite",
      note: "",
      slug: "composite",
      strips: ["SELECT"],
    },
    {
      isDiscrete: false,
      isNumeric: false,
      name: "Abundant",
      note: "",
      slug: "abundant",
      strips: ["SELECT"],
    },
  ],
  fields: [
    {
      name: "Digit sum",
      note: "The sum of its digits.",
      oeis: ["A007953"],
      slug: "digit-sum",
    },
    {
      name: "Divisor count",
      note: "How many divisors it has.",
      oeis: [],
      slug: "divisor-count",
    },
    {
      name: "Repetend length",
      note: "The digits that repeat in 1/n, when it has a repetend.",
      oeis: [],
      slug: "repetend-length",
    },
  ],
  groups: [
    { name: "Parity", note: "", oeis: [], slug: "parity" },
    { name: "Size", note: "", oeis: [], slug: "size" },
  ],
  metrics: [{ name: "Mean digit sum", note: "", slug: "mean-digit-sum" }],
  tags: [
    { name: "Prime", note: "", oeis: ["A000040"], slug: "prime" },
    { name: "Composite", note: "", oeis: [], slug: "composite" },
    { name: "Abundant", note: "", oeis: [], slug: "abundant" },
  ],
  views: [
    {
      grouping: ["parity", "size"],
      name: "By parity",
      note: "",
      selecting: null,
      slug: "by-parity",
      sorting: null,
    },
    // Test data: no real view selects anything of its own.
    {
      grouping: ["parity"],
      name: "Digit sums",
      note: "",
      selecting: { fields: ["digit-sum"], tags: [] },
      slug: "digit-sums",
      sorting: null,
    },
    {
      grouping: ["parity"],
      name: "Biggest first",
      note: "",
      selecting: null,
      slug: "biggest-first",
      sorting: [{ direction: "DESCENDING", slug: "count" }],
    },
  ],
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
  parity: ["even", "odd"],
  size: ["large", "small"],
};

/** Serves the fixture catalog, levels, numbers and number pages, and returns a handle to watch the reads. */
export function serveNumbersApi(): NumbersApi {
  let failure: undefined | { code: string; message: string };
  let catalogFailure: undefined | { code: string; message: string };
  let numberFailure: undefined | { code: string; message: string };
  let gate = Promise.resolve();
  const api: NumbersApi = {
    catalogRequests: 0,
    fail: (message, code) => {
      failure = { code, message };
    },
    failCatalog: (message, code) => {
      catalogFailure = { code, message };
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
    limits: { filterNodes: 64, groupingFilters: 64 },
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
    enumerransApi.query(CatalogDocument, () => {
      api.catalogRequests += 1;

      return catalogFailure === undefined
        ? HttpResponse.json({ data: { catalog: FIXTURE_CATALOG } })
        : refuse(catalogFailure);
    }),
    enumerransApi.query(LimitsDocument, () =>
      api.limits === undefined
        ? refuse({
            code: "GRAPHQL_VALIDATION_FAILED",
            message: 'Cannot query field "limits" on type "Catalog".',
          })
        : HttpResponse.json({
            data: { catalog: { limits: api.limits } },
          }),
    ),
    enumerransApi.query(LevelDocument, async ({ variables }) => {
      api.levelRequests.push(variables);
      await gate;

      // Like the API, a query's own grouping overrides its view's.
      const levels =
        variables.query.grouping?.levels ??
        FIXTURE_CATALOG.views.find(
          (view) => view.slug === variables.query.viewing?.view,
        )?.grouping;
      const group = levels?.[variables.query.path?.length ?? 0] ?? "";
      const count = api.headingCounts[group];
      const { page, size } = variables.query.pagination;
      const filters =
        count === undefined
          ? (HEADINGS[group] ?? [])
          : Array.from({ length: count }, (_, index) => `h${index}`).slice(
              (page - 1) * size,
              page * size,
            );

      return failure === undefined
        ? HttpResponse.json({
            data: {
              level: {
                headings: filters.map((filter, index) => ({
                  count: 5 - index,
                  filter: `${group}/${filter}`,
                  metrics: [],
                  name: filter,
                  note: null,
                })),
                pageInfo: {
                  page: variables.query.pagination.page,
                  size: variables.query.pagination.size,
                  total: count ?? api.totals.level,
                },
              },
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
      api.numbersRequests.push(variables);
      await gate;
      // Each page holds its own numbers: 2 to 4, then 102 to 104.
      const offset = (variables.query.pagination.page - 1) * 100;

      return failure === undefined
        ? HttpResponse.json({
            data: {
              numbers: {
                numbers: [2, 3, 4]
                  .map((digit) => digit + offset)
                  .map((value) => ({
                    fields: selected(variables, "fields").map((slug) => ({
                      slug,
                      value: value * 2,
                    })),
                    // Like the API, a selection naming no tag returns none.
                    tags:
                      value % 100 === 4 ||
                      selected(variables, "tags").length === 0
                        ? []
                        : ["prime"],
                    value,
                  })),
                pageInfo: {
                  page: variables.query.pagination.page,
                  size: variables.query.pagination.size,
                  total: api.totals.numbers,
                },
              },
            },
          })
        : refuse();
    }),
  );

  return api;
}

/** The selected slugs that are fields, or else tags, as the API sorts them. */
function selected(
  { query }: NumbersQueryVariables,
  kind: "fields" | "tags",
): string[] {
  return (query.selecting?.attributes ?? []).filter(
    (slug) =>
      FIXTURE_CATALOG.tags.some((tag) => tag.slug === slug) ===
      (kind === "tags"),
  );
}
