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
      "FilterNodeInput",
      "FilteringInput",
      "GroupingInput",
      "PaginationInput",
      "QueryInput",
      "RangeInput",
      "SelectingInput",
      "SortLevelInput",
      "SortingInput",
      "ViewingInput",
    ]) {
      expect(sdl).toContain(`input ${name} {`);
    }
    expect(sdl).toContain("enum SortLevelDirection {");
  });
});
