import { z } from "zod";

import { createApiReader } from "@codebase/presentation";

import type { ApiAttributes } from "./numbers-page.types";
import type { QueryCatalogOption } from "@codebase/presentation";

// 🔐 Private Constants

const environment: Record<string, unknown> = import.meta.env;

// 🔑 Public Constants

/** The sort facet that orders headings by count. */
export const COUNT_SORT = "count";

/** The sort facet that orders numbers by their own value. */
export const VALUE_SORT = "value";

/** The sorts the API takes beside the catalog's fields. */
export const SORTS: readonly QueryCatalogOption[] = [
  { name: "Count", note: "Orders headings by their count.", slug: COUNT_SORT },
  { name: "Number", note: "Orders numbers by their value.", slug: VALUE_SORT },
];

/** How the API orders numbers when a query names no sort. */
export const DEFAULT_SORT = {
  field: VALUE_SORT,
  order: "ASCENDING",
} as const;

/** The API's default GraphQL URL, when the build variable is unset. */
export const DEFAULT_ENUMERRANS_API_URL = "http://localhost:1607/graphql";

/** The layout a link names none for. */
export const DEFAULT_LAYOUT = "list";

/** The layouts the results can be drawn in. */
export const LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "List", slug: "list" },
  { name: "Grid", slug: "grid" },
  { name: "Table", slug: "table" },
];

/** The preset views, in menu order, known only to the site. */
export const VIEWS: readonly QueryCatalogOption[] = [
  {
    name: "Census",
    note: "The primes and composites in each order of magnitude.",
    query: {
      grouping: { facets: ["magnitude", "primality"] },
      selecting: {
        attributes: ["divisor-count", "divisor-sum", "mersenne-prime"],
        metrics: ["mean-divisor-sum", "mean-aliquot-sum"],
      },
    },
    slug: "census",
  },
  {
    name: "Perfect family",
    note: "The perfect numbers and their closest relatives.",
    query: {
      filtering: {
        rules: [
          {
            either: "family",
            field: "perfection-type",
            operator: "IS",
            values: ["exact-ratio", "near-misses", "divisor-averages"],
          },
          {
            either: "family",
            field: "chosen-divisor-type",
            operator: "IS",
            values: [
              "unitary-perfect",
              "bi-unitary-perfect",
              "infinitary-perfect",
            ],
          },
        ],
      },
      grouping: { facets: ["perfection-type"] },
      selecting: {
        attributes: [
          "abundancy",
          "multi-perfect",
          "hemi-perfect",
          "perfect",
          "tri-perfect",
          "quad-perfect",
          "almost-perfect",
          "near-perfect",
          "semi-perfect",
          "unitary-perfect",
          "bi-unitary-perfect",
          "infinitary-perfect",
          "harmonic",
          "sublime",
        ],
      },
      sorting: { facets: [{ field: COUNT_SORT, order: "DESCENDING" }] },
    },
    slug: "perfect-family",
  },
  {
    name: "Divisor-rich numbers",
    note: "Records for divisors or abundancy, or past Robin's bound.",
    query: {
      filtering: {
        rules: [{ field: "divisor-rich", operator: "ANY", values: [] }],
      },
      grouping: { facets: ["divisor-rich"] },
      selecting: {
        attributes: [
          "divisor-count",
          "unitary-divisor-count",
          "divisor-sum",
          "unitary-divisor-sum",
          "bi-unitary-divisor-sum",
          "infinitary-divisor-sum",
          "highly-composite",
          "superabundant",
          "colossally-abundant",
          "robin-violator",
        ],
        metrics: ["mean-divisor-sum", "mean-aliquot-sum"],
      },
      sorting: { facets: [{ field: "divisor-count", order: "DESCENDING" }] },
    },
    slug: "divisor-rich-numbers",
  },
  {
    name: "Friendly and solitary",
    note: "Whether another number shares each one's abundancy, if known.",
    query: {
      grouping: { facets: ["friendliness", "abundancy-by-0-5"] },
      selecting: {
        attributes: [
          "abundancy",
          "abundancy-numerator",
          "abundancy-denominator",
        ],
      },
      sorting: { facets: [{ field: "abundancy", order: "DESCENDING" }] },
    },
    slug: "friendly-and-solitary",
  },
  {
    name: "Aliquot fates",
    note: "Where each aliquot sequence ends up, and how long it takes.",
    query: {
      grouping: {
        facets: ["abundance", "aliquot-fate", "aliquot-length-by-10"],
      },
      selecting: {
        attributes: [
          "aliquot-length",
          "aliquot-sum",
          "perfect",
          "amicable",
          "sociable",
          "aspiring",
          "socially-aspiring",
        ],
      },
      sorting: { facets: [{ field: "aliquot-length", order: "DESCENDING" }] },
    },
    slug: "aliquot-fates",
  },
  {
    name: "Loops and pairs",
    note: "The numbers whose sequence comes back to where it began.",
    query: {
      filtering: {
        rules: [
          {
            either: "loop",
            field: "aliquot-fate",
            operator: "IS",
            values: ["in-a-loop"],
          },
          {
            either: "loop",
            field: "quasi-aliquot-fate",
            operator: "IS",
            values: ["in-a-quasi-loop"],
          },
        ],
      },
      grouping: { facets: ["loop-type", "quasi-loop-type"] },
      selecting: {
        attributes: ["aliquot-sum", "quasi-aliquot-sum", "unitary-aliquot-sum"],
      },
    },
    slug: "loops-and-pairs",
  },
  {
    name: "Quasi-aliquot fates",
    note: "The same fates when 1 does not count as a divisor.",
    query: {
      grouping: {
        facets: [
          "quasi-abundance",
          "quasi-aliquot-fate",
          "quasi-aliquot-length-by-10",
        ],
      },
      selecting: {
        attributes: [
          "quasi-aliquot-length",
          "quasi-aliquot-sum",
          "betrothed",
          "quasi-socially-aspiring",
          "quasi-touchable",
          "quasi-untouchable",
        ],
      },
      sorting: {
        facets: [{ field: "quasi-aliquot-length", order: "DESCENDING" }],
      },
    },
    slug: "quasi-aliquot-fates",
  },
  {
    name: "Untouchable numbers",
    note: "The numbers that are not the aliquot sum of any number.",
    query: {
      filtering: {
        rules: [
          { field: "touchability", operator: "IS", values: ["untouchable"] },
        ],
      },
      grouping: { facets: ["abundance", "abundant-type"] },
      selecting: {
        attributes: ["aliquot-sum", "weird", "primitive-abundant"],
      },
    },
    slug: "untouchable-numbers",
  },
];

/** Posts a typed document to the Enumerrans API. */
export const queryApi = createApiReader({
  url: z
    .string()
    .min(1)
    .catch(DEFAULT_ENUMERRANS_API_URL)
    .parse(environment["VITE_ENUMERRANS_API_URL"]),
});

/** What stands for the API's answer until it is read. */
export const EMPTY_ATTRIBUTES: ApiAttributes = {
  attributes: [],
  limits: {
    filterNodes: Number.POSITIVE_INFINITY,
    groupingFacets: Number.POSITIVE_INFINITY,
    selectingAttributes: Number.POSITIVE_INFINITY,
    sortingFacets: Number.POSITIVE_INFINITY,
  },
  metrics: [],
};
