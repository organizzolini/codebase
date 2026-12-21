import { HttpResponse } from "msw";

import {
  CatalogDocument,
  LevelDocument,
  NumbersDocument,
} from "../../src/graphql/generated/operations";

import { enumeruntApi } from "./enumerunt-api";
import { serveGraphqlApi } from "./graphql-api";

import type {
  CatalogQuery,
  LevelQueryVariables,
  NumbersQueryVariables,
} from "../../src/graphql/generated/operations";

/** A mock API: its reads, and a way to fail them. */
export interface NumbersApi {
  /** Answers the reads of levels and numbers with the error, not the catalog's. */
  fail: (message: string, code: string) => void;
  /** Answers the catalog's read with the error. */
  failCatalog: (message: string, code: string) => void;
  levelRequests: LevelQueryVariables[];
  numbersRequests: NumbersQueryVariables[];
}

/** The catalog the fixture serves: two groups, two fields, one metric. */
export const FIXTURE_CATALOG: CatalogQuery["catalog"] = {
  fields: [
    { name: "Digit sum", note: "", oeis: ["A007953"], slug: "digit-sum" },
    { name: "Divisor count", note: "", oeis: [], slug: "divisor-count" },
  ],
  groups: [
    { name: "Parity", note: "", oeis: [], slug: "parity" },
    { name: "Size", note: "", oeis: [], slug: "size" },
  ],
  metrics: [{ name: "Mean digit sum", note: "", slug: "mean-digit-sum" }],
  tags: [{ name: "Prime", note: "", oeis: ["A000040"], slug: "prime" }],
  views: [{ name: "By parity", note: "", slug: "by-parity" }],
};

/** The headings each group's level holds, as `group/filter`. */
const HEADINGS: Readonly<Record<string, readonly string[]>> = {
  parity: ["even", "odd"],
  size: ["large", "small"],
};

/**
 * Serves the fixture catalog, a heading level for each group and three numbers
 * a page, and returns a handle to watch the reads.
 */
export function serveNumbersApi(): NumbersApi {
  let failure: undefined | { code: string; message: string };
  let catalogFailure: undefined | { code: string; message: string };
  const api: NumbersApi = {
    fail: (message, code) => {
      failure = { code, message };
    },
    failCatalog: (message, code) => {
      catalogFailure = { code, message };
    },
    levelRequests: [],
    numbersRequests: [],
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
    enumeruntApi.query(CatalogDocument, () =>
      catalogFailure === undefined
        ? HttpResponse.json({ data: { catalog: FIXTURE_CATALOG } })
        : refuse(catalogFailure),
    ),
    enumeruntApi.query(LevelDocument, ({ variables }) => {
      api.levelRequests.push(variables);

      const group =
        variables.query.grouping?.levels[variables.query.path?.length ?? 0] ??
        "";

      return failure === undefined
        ? HttpResponse.json({
            data: {
              level: {
                headings: (HEADINGS[group] ?? []).map((filter, index) => ({
                  count: 5 - index,
                  filter: `${group}/${filter}`,
                  metrics: [],
                  name: filter,
                  note: null,
                })),
                pageInfo: { page: 1, size: 50, total: 2 },
              },
            },
          })
        : refuse();
    }),
    enumeruntApi.query(NumbersDocument, ({ variables }) => {
      api.numbersRequests.push(variables);

      return failure === undefined
        ? HttpResponse.json({
            data: {
              numbers: {
                numbers: [2, 3, 4].map((value) => ({
                  fields: (variables.query.selecting?.fields ?? []).map(
                    (slug) => ({ slug, value: value * 2 }),
                  ),
                  tags: value === 4 ? [] : ["prime"],
                  value,
                })),
                pageInfo: { page: 1, size: 50, total: 3 },
              },
            },
          })
        : refuse();
    }),
  );

  return api;
}
