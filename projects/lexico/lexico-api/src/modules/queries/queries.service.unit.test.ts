import { GraphQLError } from "graphql";
import { beforeAll, describe, expect, it } from "vitest";

import { ConditionOperator, QueryRootsService } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryErrorsService } from "./modules/query-errors/query-errors.service";
import { QueriesService } from "./queries.service";

import type { QueryAttribute } from "./queries.types";
import type { GraphQLData, QueryInput } from "@codebase/interface";

const PROVIDERS = [QueryErrorsService, QueryRootsService];

/** One made-up row, allowing nothing beside its facts. */
const rowOf = (
  slug: string,
  parent?: string,
  facts: Partial<QueryAttribute> = {},
): QueryAttribute => ({
  isFilterable: false,
  isGroupable: false,
  isSortable: false,
  parents: parent === undefined ? [] : [{ order: 1, slug: parent }],
  slug,
  ...facts,
});

/** Dishes: nothing here is a dictionary's. */
const SAMPLE_ATTRIBUTES: readonly QueryAttribute[] = [
  rowOf("dish"),
  rowOf("cuisine", "dish", { isFilterable: true, isGroupable: true }),
  rowOf("rating", "dish", { isSortable: true }),
  rowOf("batch", "dish", { isGroupable: true }),
  rowOf("italian", "cuisine", { isFilterable: true }),
];

const PAGINATION = { page: 1, size: 5 };

describe(QueriesService, () => {
  let service: QueriesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QueriesService, {
      providers: PROVIDERS,
    }));
  });

  /** The code and message a query of dishes is refused with. */
  const refusalOf = (input: Partial<GraphQLData<QueryInput>>): unknown => {
    try {
      service.read({ pagination: PAGINATION, ...input }, SAMPLE_ATTRIBUTES);
    } catch (error) {
      return error instanceof GraphQLError
        ? [error.extensions["code"], error.message]
        : error;
    }

    return undefined;
  };

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QueriesService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(QueriesService);
  });

  it("reads a query against the attributes given, each root as its own", () => {
    expect(
      service.read(
        {
          filtering: {
            root: {
              condition: {
                field: "dish",
                operator: ConditionOperator.ANY,
                values: [],
              },
            },
          },
          grouping: { facets: ["dish"] },
          pagination: PAGINATION,
          path: ["cuisine/italian", "batch/other"],
          sorting: {
            facets: [
              { field: "dish", order: "descending" },
              { field: "count", order: "ascending" },
            ],
          },
        },
        SAMPLE_ATTRIBUTES,
      ),
    ).toStrictEqual({
      facets: ["cuisine", "batch"],
      filtering: {
        root: {
          or: [
            {
              condition: {
                field: "cuisine",
                operator: ConditionOperator.ANY,
                values: [],
              },
            },
          ],
        },
      },
      pagination: PAGINATION,
      path: [
        { field: "cuisine", value: "italian" },
        { field: "batch", value: "other" },
      ],
      sorts: [
        { field: "rating", order: "descending" },
        { field: "count", order: "ascending" },
      ],
    });
  });

  it.each([
    ["rating", "BAD_USER_INPUT", "rating cannot be grouped by."],
    ["gender", "NOT_FOUND", "No group or filter is named gender."],
  ])("refuses to group by %s", (facet, code, message) => {
    expect(refusalOf({ grouping: { facets: [facet] } })).toStrictEqual([
      code,
      message,
    ]);
  });

  it.each([
    ["cuisine/rating", "BAD_USER_INPUT", "rating is not a value of cuisine."],
    ["batch/italian", "BAD_USER_INPUT", "italian is not a value of batch."],
    [
      "cuisine/feminine",
      "NOT_FOUND",
      "No group or filter is named cuisine/feminine.",
    ],
    ["dish/cuisine", "BAD_USER_INPUT", "dish cannot be grouped by."],
    [
      "gender/feminine",
      "NOT_FOUND",
      "No group or filter is named gender/feminine.",
    ],
    [
      "batch/other",
      "BAD_USER_INPUT",
      "A path's headings must belong to the grouping facets, in order.",
    ],
  ])("refuses to open %s", (heading, code, message) => {
    expect(
      refusalOf({ grouping: { facets: ["cuisine"] }, path: [heading] }),
    ).toStrictEqual([code, message]);
  });

  it.each([
    [["cuisine"], "BAD_USER_INPUT", "cuisine cannot be sorted by."],
    [["lemma"], "NOT_FOUND", "No sort is named lemma."],
    [["relevance"], "NOT_FOUND", "No sort is named relevance."],
    [
      ["count", "count"],
      "BAD_USER_INPUT",
      "A sorting takes at most one count facet.",
    ],
  ])("refuses to sort by %j", (fields, code, message) => {
    const facets = fields.map((field) => ({
      field,
      order: "ascending" as const,
    }));

    expect(refusalOf({ sorting: { facets } })).toStrictEqual([code, message]);
  });

  it("takes the sorts a caller adds", () => {
    const facets = [{ field: "freshness", order: "ascending" as const }];

    expect(
      service.read(
        { pagination: PAGINATION, sorting: { facets } },
        SAMPLE_ATTRIBUTES,
        ["freshness"],
      ).sorts,
    ).toStrictEqual(facets);
  });

  it("refuses a view", () => {
    expect(refusalOf({ viewing: { view: "calendar" } })).toStrictEqual([
      "NOT_FOUND",
      "No view is named calendar.",
    ]);
  });

  it("refuses a query its schema does not take, in words", () => {
    expect(refusalOf({ pagination: { page: 0, size: 5 } })).toStrictEqual([
      "BAD_USER_INPUT",
      "Too small: expected number to be >=1",
    ]);
  });
});
