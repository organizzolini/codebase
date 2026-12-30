import { Module } from "@nestjs/common";
import { Args, Query, Resolver } from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { GraphqlSchemaService } from "../graphql-schema/graphql-schema.service";

import { QueryInput } from "./query-inputs.entities";

/** Declares one query over the standard inputs, so NestJS prints them. */
@Resolver()
class QueryResolver {
  @Query(() => String)
  public run(
    @Args("query", { type: () => QueryInput }) _query: QueryInput,
  ): string {
    throw new Error("Only printed, never run.");
  }
}

@Module({ providers: [QueryResolver] })
class QueryInputsTestModule {}

describe("query inputs schema", () => {
  it("prints every input type", async () => {
    expect.hasAssertions();

    const sdl = await new GraphqlSchemaService().print(QueryInputsTestModule);

    for (const name of [
      "FilterConditionInput",
      "FilterNodeInput",
      "FilteringInput",
      "GroupingInput",
      "PaginationInput",
      "QueryInput",
      "SelectingInput",
      "SortingFacetInput",
      "SortingInput",
      "ViewingInput",
    ]) {
      expect(sdl).toContain(`input ${name} {`);
    }
    expect(sdl).toContain("enum SortOrder {");
    for (const operator of [
      "ALL_OF",
      "ANY",
      "AT_LEAST",
      "AT_MOST",
      "BETWEEN",
      "CONTAINS",
      "GREATER_THAN",
      "IS",
      "LESS_THAN",
      "MATCHES",
      "MEANS",
      "SIMILAR_TO",
      "STARTS_WITH",
    ]) {
      expect(sdl).toMatch(
        new RegExp(String.raw`enum ConditionOperator \{[^}]*${operator}`),
      );
    }
    const selecting = /input SelectingInput \{([^}]*)\}/.exec(sdl)?.[1];
    expect(selecting).toContain("attributes: [String!]!\n");
    expect(selecting).not.toMatch(/\b(?:fields|tags):/);
    expect(/input FilterNodeInput \{([^}]*)\}/.exec(sdl)?.[1]).not.toMatch(
      /\b(?:filter|range):/,
    );
    expect(sdl).not.toContain("RangeInput");
  });
});
