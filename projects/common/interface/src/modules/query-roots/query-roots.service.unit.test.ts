import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryRootsService } from "./query-roots.service";

import type { GraphQLData } from "../graphql-server/graphql-server.types";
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
});
