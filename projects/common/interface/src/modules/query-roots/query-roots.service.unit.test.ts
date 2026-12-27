import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryRootsService } from "./query-roots.service";

import type { GraphQLData } from "../graphql-server/graphql-server.types";
import type { FilterNodeValue } from "../query-inputs/query-inputs.types";
import type { Attribute } from "../query-outputs/query-outputs-attributes.entities";

/** An attribute under parents, each with its order there. */
function attribute(
  slug: string,
  ...parents: [string, number][]
): GraphQLData<Pick<Attribute, "parents" | "slug">> {
  return {
    parents: parents.map(([parent, order]) => ({ order, slug: parent })),
    slug,
  };
}

const ATTRIBUTES = [
  attribute("when"),
  attribute("what"),
  attribute("day", ["when", 2]),
  attribute("year", ["when", 1]),
  attribute("body", ["what", 1]),
  attribute("sign", ["what", 1]),
  attribute("shared", ["when", 3], ["what", 0]),
  attribute("mars", ["body", 1]),
  attribute("plain"),
];

describe(QueryRootsService, () => {
  let service: QueryRootsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QueryRootsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QueryRootsService);

    expect(instance).toBeInstanceOf(QueryRootsService);
  });

  describe("expandRoots", () => {
    it.each([
      [
        "puts a root's attributes in its order",
        ["when"],
        ["year", "day", "shared"],
      ],
      ["orders ties as listed", ["what"], ["shared", "body", "sign"]],
      [
        "keeps the order of the levels",
        ["plain", "when", "body"],
        ["plain", "year", "day", "shared", "body"],
      ],
      ["leaves a plain attribute alone", ["plain"], ["plain"]],
      ["leaves an attribute with values alone", ["body"], ["body"]],
      ["leaves an unknown slug alone", ["unknown"], ["unknown"]],
      [
        "drops an attribute a level already listed",
        ["day", "when"],
        ["day", "year", "shared"],
      ],
      [
        "drops an attribute an earlier root listed",
        ["what", "when"],
        ["shared", "body", "sign", "year", "day"],
      ],
    ])("%s", (_case, levels, expected) => {
      expect.hasAssertions();

      expect(service.expandRoots(levels, ATTRIBUTES)).toStrictEqual(expected);
    });

    it("treats an attribute without parents listed as having none", () => {
      expect.hasAssertions();

      expect(
        service.expandRoots(["bare"], [{ parents: null, slug: "bare" }]),
      ).toStrictEqual(["bare"]);
    });
  });

  describe("expandRootFilters", () => {
    /** A row under parents, filterable unless said. */
    function row(
      slug: string,
      parents: string[] = [],
      isFilterable = true,
    ): GraphQLData<Pick<Attribute, "isFilterable" | "parents" | "slug">> {
      return {
        ...attribute(slug, ...parents.map((parent) => inPlace(parent))),
        isFilterable,
      };
    }

    /** A parent, first among its children. */
    function inPlace(parent: string): [string, number] {
      return [parent, 1];
    }

    const rows = [
      row("shape"),
      row("color", ["shape"]),
      row("size", ["shape"]),
      row("length", ["shape"]),
      row("hidden", ["shape"], false),
      row("bare"),
      row("width", ["bare"]),
      row("red", ["color"]),
      row("shared", ["color", "size"]),
      row("big", ["size"]),
      row("secret", ["hidden"]),
    ];

    /** A condition. */
    function leaf(
      field: string,
      operator: "any" | "is",
      ...values: string[]
    ): FilterNodeValue {
      return { condition: { field, operator, values } };
    }

    const anyColor = leaf("color", "any");
    const anySize = leaf("size", "any");
    const anyShape = { or: [anyColor, anySize] };

    it.each<[string, FilterNodeValue, FilterNodeValue?]>([
      ["any value of a root", leaf("shape", "any"), anyShape],
      [
        "a root with exceptions, hidden under each attribute that lists them",
        leaf("shape", "any", "shared", "big"),
        {
          and: [
            anyShape,
            { not: leaf("color", "is", "shared") },
            { not: leaf("size", "is", "shared", "big") },
          ],
        },
      ],
      [
        "an exception nothing lists, left for the API to refuse",
        leaf("shape", "any", "secret"),
        { or: [leaf("color", "any", "secret"), anySize] },
      ],
      [
        "conditions under and, or and not",
        {
          and: [
            { not: leaf("shape", "any") },
            { or: [leaf("shape", "any"), leaf("red", "is")] },
          ],
        },
        { and: [{ not: anyShape }, { or: [anyShape, leaf("red", "is")] }] },
      ],
      ["another operator on a root", leaf("shape", "is", "red")],
      ["any value of an attribute", leaf("color", "any", "red")],
      ["a root whose attributes list no values", leaf("bare", "any")],
      ["an unknown slug", leaf("unknown", "any")],
      ["an empty node", {}],
    ])("rewrites %s", (_case, node, expected = node) => {
      expect.hasAssertions();

      expect(service.expandRootFilters(node, rows)).toStrictEqual(expected);
    });
  });
});
