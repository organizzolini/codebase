import { GraphQLError } from "graphql";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { ConditionOperator } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SAMPLE_ATTRIBUTES } from "../../../../../testing/fixtures/sample-attributes";
import { QueryErrorsService } from "../query-errors/query-errors.service";

import { QueryFiltersService } from "./query-filters.service";

import type { QueryFiltering } from "../../queries.types";
import type { FilterKeeper } from "./query-filters.types";

const PROVIDERS = [QueryErrorsService];

type Node = QueryFiltering["root"];

/** A condition node. */
const where = (
  field: string,
  operator: ConditionOperator,
  ...values: string[]
): Node => ({ condition: { field, operator, values } });

const LISTED = where("cuisine", ConditionOperator.IS, "italian");
const BLANK = where("cuisine", ConditionOperator.IS, " ");
const TITLE = where("title", ConditionOperator.CONTAINS, "soup");

describe(QueryFiltersService, () => {
  let service: QueryFiltersService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QueryFiltersService, {
      providers: PROVIDERS,
    }));
  });

  /** The tree a filter is read as. */
  const read = (root: Node, isKept?: FilterKeeper): unknown =>
    service.read({ root }, SAMPLE_ATTRIBUTES, isKept);

  /** The code and message a filter is refused with. */
  const refusalOf = (root: Node): unknown => {
    try {
      read(root);
    } catch (error) {
      return error instanceof GraphQLError
        ? [error.extensions["code"], error.message]
        : error;
    }

    return undefined;
  };

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QueryFiltersService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(QueryFiltersService);
  });

  it("reads no filter as nothing", () => {
    expect(service.read(undefined, SAMPLE_ATTRIBUTES)).toBeUndefined();
  });

  it("keeps a tree's shape", () => {
    const root = { and: [LISTED, { or: [TITLE, { not: LISTED }] }] };

    expect(read(root)).toStrictEqual(root);
  });

  it.each<[string, Node, Node | undefined]>([
    ["a blank condition", BLANK, undefined],
    ["a `not` of blanks", { not: BLANK }, undefined],
    ["a branch of blanks", { or: [BLANK, { and: [BLANK] }] }, undefined],
    ["a blank beside others", { and: [BLANK, TITLE] }, { and: [TITLE] }],
    [
      "a blank value beside others",
      where("batch", ConditionOperator.IS, "", "monday"),
      where("batch", ConditionOperator.IS, "monday"),
    ],
  ])("drops %s", (_, root, expected) => {
    expect(read(root)).toStrictEqual(expected);
  });

  it.each([
    ["any value", where("cuisine", ConditionOperator.ANY)],
    ["any but one", where("cuisine", ConditionOperator.ANY, "italian")],
    ["no value", where("cuisine", ConditionOperator.IS, "other")],
    ["an open range", where("batch", ConditionOperator.BETWEEN, "", "9")],
    ["an unlisted value", where("batch", ConditionOperator.IS, "monday")],
    ["a number", where("price", ConditionOperator.IS, "-1.5", "2e+3")],
    ["a range of numbers", where("price", ConditionOperator.BETWEEN, "", "9")],
    ["any but an unlisted", where("batch", ConditionOperator.ANY, "monday")],
  ])("takes %s", (_, root) => {
    expect(read(root)).toStrictEqual(root);
  });

  it.each([
    [
      where("gender", ConditionOperator.IS, "feminine"),
      "NOT_FOUND",
      "No attribute is named gender.",
    ],
    [
      where("cuisine", ConditionOperator.CONTAINS, "italian"),
      "BAD_USER_INPUT",
      "contains does not apply to cuisine.",
    ],
    [
      where("cuisine", ConditionOperator.IS, "feminine"),
      "NOT_FOUND",
      "No group or filter is named cuisine/feminine.",
    ],
    [
      where("cuisine", ConditionOperator.IS, "rating"),
      "BAD_USER_INPUT",
      "rating is not a value of cuisine.",
    ],
    [
      where("cuisine", ConditionOperator.ANY, "other"),
      "BAD_USER_INPUT",
      "other is not a value of cuisine.",
    ],
    [
      where("batch", ConditionOperator.IS, "a\0"),
      "BAD_USER_INPUT",
      "A filter value holds a null character.",
    ],
    [
      where("price", ConditionOperator.IS, "2", "0x10"),
      "BAD_USER_INPUT",
      "0x10 is not a number.",
    ],
    [
      where("price", ConditionOperator.IS, "1e+999"),
      "BAD_USER_INPUT",
      "1e+999 is not a number.",
    ],
    [
      where("price", ConditionOperator.BETWEEN, "2020-01-01", ""),
      "BAD_USER_INPUT",
      "2020-01-01 is not a number.",
    ],
    [
      {},
      "BAD_USER_INPUT",
      "A filter node sets none of and, or, not or condition.",
    ],
  ])("refuses %j", (root, code, message) => {
    expect(refusalOf(root)).toStrictEqual([code, message]);
  });

  it("drops what the caller does not keep, saying what stands beside an `or`", () => {
    const isKept = vi.fn<FilterKeeper>(({ field }) => field !== "title");

    expect(
      read({ and: [LISTED, { or: [TITLE, LISTED, { not: TITLE }] }] }, isKept),
    ).toStrictEqual({ and: [LISTED, { or: [LISTED] }] });
    expect(
      isKept.mock.calls.map(([{ field }, isAlternative]) => [
        field,
        isAlternative,
      ]),
    ).toStrictEqual([
      ["cuisine", false],
      ["title", true],
      ["cuisine", true],
      ["title", false],
    ]);
  });
});
