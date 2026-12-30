import { Module } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { GraphqlSchemaService } from "../graphql-schema/graphql-schema.service";

import {
  CatalogAttribute,
  CatalogLimits,
  FacetPage,
} from "./query-outputs.entities";

/** Answers with the shared outputs, so NestJS prints them. */
@Resolver()
class QueryResolver {
  @Query(() => [CatalogAttribute])
  public attributes(): CatalogAttribute[] {
    throw new Error("Only printed, never run.");
  }

  @Query(() => FacetPage)
  public facet(): FacetPage {
    throw new Error("Only printed, never run.");
  }

  @Query(() => CatalogLimits)
  public limits(): CatalogLimits {
    throw new Error("Only printed, never run.");
  }
}

@Module({ providers: [QueryResolver] })
class QueryOutputsTestModule {}

describe("query outputs schema", () => {
  it.each([
    ["HeadingMetric", ["slug: String!", "value: Float\n"]],
    [
      "Heading",
      [
        "count: Int!",
        "filter: String!",
        "metrics: [HeadingMetric!]!",
        "name: String!",
        "note: String\n",
        "properties: [HeadingProperty!]\n",
      ],
    ],
    ["HeadingProperty", ["slug: String!", "values: [String!]!"]],
    ["FacetPageInfo", ["page: Int!", "size: Int!", "total: Int!"]],
    ["FacetPage", ["headings: [Heading!]!", "pageInfo: FacetPageInfo!"]],
    [
      "CatalogAttribute",
      [
        "name: String!",
        "note: String!",
        "operators: [ConditionOperator!]!",
        "slug: String!",
      ],
    ],
    [
      "CatalogLimits",
      [
        "filterNodes: Int!",
        "groupingFacets: Int!",
        "selectingAttributes: Int!",
        "sortingAttributes: Int\n",
        "sortingFacets: Int!",
      ],
    ],
  ])("prints %s", async (name, fields) => {
    expect.hasAssertions();

    const sdl = await new GraphqlSchemaService().print(QueryOutputsTestModule);
    const body = new RegExp(String.raw`type ${name} \{([^}]*)\}`).exec(
      sdl,
    )?.[1];

    for (const field of fields) expect(body).toContain(field);
  });

  it("leaves CatalogAttribute with its own fields alone", async () => {
    expect.hasAssertions();

    const sdl = await new GraphqlSchemaService().print(QueryOutputsTestModule);
    const body = /type CatalogAttribute \{([^}]*)\}/.exec(sdl)?.[1];

    expect(body?.match(/^ {2}\w+(?=:)/gm)?.map((l) => l.trim())).toStrictEqual([
      "name",
      "note",
      "operators",
      "slug",
    ]);
  });
});
