import { Module } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { GraphqlSchemaService } from "../graphql-schema/graphql-schema.service";

import {
  CatalogAttribute,
  CatalogLimits,
  LevelPage,
} from "./query-outputs.entities";

/** Answers with the shared outputs, so NestJS prints them. */
@Resolver()
class QueryResolver {
  @Query(() => [CatalogAttribute])
  public attributes(): CatalogAttribute[] {
    throw new Error("Only printed, never run.");
  }

  @Query(() => LevelPage)
  public level(): LevelPage {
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
      ],
    ],
    ["LevelPageInfo", ["page: Int!", "size: Int!", "total: Int!"]],
    ["LevelPage", ["headings: [Heading!]!", "pageInfo: LevelPageInfo!"]],
    [
      "CatalogAttribute",
      [
        "isDiscrete: Boolean!",
        "isNumeric: Boolean!",
        "name: String!",
        "note: String!",
        "operators: [ConditionOperator!]!",
        "slug: String!",
        "strips: [QueryStrip!]!",
      ],
    ],
    [
      "CatalogLimits",
      [
        "filterNodes: Int!",
        "groupingFilters: Int!",
        "groupingLevels: Int!",
        "selectingAttributes: Int!",
        "sortingAttributes: Int\n",
        "sortingLevels: Int!",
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

  it("prints the strips an attribute is offered in", async () => {
    expect.hasAssertions();

    const sdl = await new GraphqlSchemaService().print(QueryOutputsTestModule);
    const body = /enum QueryStrip \{([^}]*)\}/.exec(sdl)?.[1];

    expect(
      body?.match(/^ {2}[A-Z]+$/gm)?.map((line) => line.trim()),
    ).toStrictEqual(["FILTER", "GROUP", "SELECT", "SORT"]);
  });

  it("leaves CatalogAttribute with its own fields alone", async () => {
    expect.hasAssertions();

    const sdl = await new GraphqlSchemaService().print(QueryOutputsTestModule);
    const body = /type CatalogAttribute \{([^}]*)\}/.exec(sdl)?.[1];

    expect(body?.match(/^ {2}\w+(?=:)/gm)?.map((l) => l.trim())).toStrictEqual([
      "isDiscrete",
      "isNumeric",
      "name",
      "note",
      "operators",
      "slug",
      "strips",
    ]);
  });
});
