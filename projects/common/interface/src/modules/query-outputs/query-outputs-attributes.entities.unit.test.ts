import { Module } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { GraphqlSchemaService } from "../graphql-schema/graphql-schema.service";

import { Attributes } from "./query-outputs-attributes.entities";

/** Answers with the shared outputs, so NestJS prints them. */
@Resolver()
class QueryResolver {
  @Query(() => Attributes)
  public attributes(): Attributes {
    throw new Error("Only printed, never run.");
  }
}

@Module({ providers: [QueryResolver] })
class AttributeOutputsTestModule {}

describe("attribute outputs schema", () => {
  it.each([
    [
      "Attribute",
      [
        "count: Int\n",
        "icon: String\n",
        "isDisabled: Boolean!",
        "isDiscrete: Boolean!",
        "isFilterRequired: Boolean!",
        "isGroupDefault: Boolean!",
        "isNumeric: Boolean!",
        "isSelectedDefault: Boolean!",
        "isSortedDefault: Boolean!",
        "link: String\n",
        "name: String!",
        "note: String!",
        "operators: [ConditionOperator!]!",
        "parent: String\n",
        "section: String\n",
        "slug: String!",
        "strips: [QueryStrip!]!",
        "value: Float\n",
      ],
    ],
    [
      "AttributeMetric",
      ["icon: String\n", "name: String!", "note: String!", "slug: String!"],
    ],
    [
      "Attributes",
      [
        "attributes: [Attribute!]!",
        "limits: CatalogLimits!",
        "metrics: [AttributeMetric!]!",
      ],
    ],
  ])("prints %s", async (name, fields) => {
    expect.hasAssertions();

    const sdl = await new GraphqlSchemaService().print(
      AttributeOutputsTestModule,
    );
    const body = new RegExp(String.raw`type ${name} \{([^}]*)\}`).exec(
      sdl,
    )?.[1];

    for (const field of fields) expect(body).toContain(field);
  });
});
