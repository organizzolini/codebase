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
        "defaultFilter: AttributeDefaultFilter\n",
        "groupingSteps: [AttributeGroupingStep!]!",
        "icon: String\n",
        "implies: [String!]!",
        "isDisabled: Boolean!",
        "isFilterable: Boolean!",
        "isFilteringRequired: Boolean!",
        "isGroupable: Boolean!",
        "isGroupingDefault: Boolean!",
        "isGroupingRequired: Boolean!",
        "isMultivalued: Boolean!",
        "isSelectable: Boolean!",
        "isSelectingDefault: Boolean!",
        "isSortable: Boolean!",
        "isSortingDefault: Boolean!",
        "link: String\n",
        "name: String!",
        "note: String!",
        "operators: [ConditionOperator!]!",
        "parents: [AttributeParent!]!",
        "properties: [String!]\n",
        "section: String\n",
        "slug: String!",
        "value: Float\n",
        "valueType: AttributeValueType\n",
      ],
    ],
    [
      "AttributeDefaultFilter",
      ["operator: ConditionOperator!", "values: [String!]!"],
    ],
    ["AttributeGroupingStep", ["name: String!", "slug: String!"]],
    ["AttributeParent", ["order: Int!", "slug: String!"]],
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

  it("drops the fields only the old menus read", async () => {
    expect.hasAssertions();

    const sdl = await new GraphqlSchemaService().print(
      AttributeOutputsTestModule,
    );

    expect(sdl).not.toMatch(/\b(isDiscrete|isNumeric|strips|QueryStrip)\b/);
    expect(/type Attribute \{([^}]*)\}/.exec(sdl)?.[1]).not.toContain(
      "parent: ",
    );
  });

  it("prints AttributeValueType", async () => {
    expect.hasAssertions();

    const sdl = await new GraphqlSchemaService().print(
      AttributeOutputsTestModule,
    );

    expect(/enum AttributeValueType \{([^}]*)\}/.exec(sdl)?.[1]?.trim()).toBe(
      ["CATEGORY", "DATE", "DURATION", "NUMBER", "PERIOD", "TEXT"].join("\n  "),
    );
  });
});
