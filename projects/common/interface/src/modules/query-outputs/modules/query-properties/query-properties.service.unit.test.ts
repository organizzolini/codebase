import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryPropertiesService } from "./query-properties.service";

const ATTRIBUTES = [
  { properties: ["founded", "country"], slug: "maker" },
  { properties: ["maker", "founded"], slug: "model" },
  { properties: null, slug: "color" },
  { slug: "country" },
  { slug: "founded" },
];

describe(QueryPropertiesService, () => {
  let service: QueryPropertiesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QueryPropertiesService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QueryPropertiesService);

    expect(instance).toBeInstanceOf(QueryPropertiesService);
  });

  describe("facetOf", () => {
    it.each<[string, string, string[], number | undefined]>([
      ["grouped by the attribute that lists it", "founded", ["maker"], 0],
      ["nested under another", "founded", ["color", "maker"], 1],
      ["fixed by two facets", "founded", ["color", "maker", "model"], 1],
      ["fixed by two facets, reversed", "founded", ["model", "maker"], 0],
      ["a facet itself", "color", ["maker", "color"], 1],
      ["a facet under one that lists it", "country", ["maker", "country"], 0],
      ["a facet above one that lists it", "country", ["country", "maker"], 0],
      ["listed only by a property's own list", "country", ["model"], undefined],
      ["grouped by something else", "founded", ["color"], undefined],
      ["grouped by an unknown facet", "founded", ["unknown"], undefined],
      ["ungrouped", "founded", [], undefined],
    ])("finds the outermost facet: %s", (_case, slug, facets, expected) => {
      expect.hasAssertions();

      expect(service.facetOf(slug, facets, ATTRIBUTES)).toBe(expected);
    });
  });
});
