import { Module } from "@nestjs/common";
import { Args, Query, Resolver } from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { GraphqlSchemaService } from "../graphql-schema/graphql-schema.service";

import { LevelPage, QueryInput } from "./query-inputs.entities";

/** Declares one query over the standard inputs and outputs, so NestJS prints them. */
@Resolver()
class LevelPageResolver {
  @Query(() => LevelPage)
  public levelPage(
    @Args("query", { type: () => QueryInput }) _query: QueryInput,
  ): LevelPage {
    throw new Error("Only printed, never run.");
  }
}

@Module({ providers: [LevelPageResolver] })
class QueryInputsTestModule {}

describe("query inputs schema", () => {
  it("prints every input and output type", async () => {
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
    for (const name of [
      "Heading",
      "HeadingMetric",
      "LevelPage",
      "LevelPageInfo",
    ]) {
      expect(sdl).toContain(`type ${name} {`);
    }

    expect(sdl).toContain("enum SortDirection {");
    expect(sdl).toMatch(/type Heading \{[^}]*metrics: \[HeadingMetric!\]!/s);
    expect(sdl).toMatch(
      /type HeadingMetric \{[^}]*slug: String![^}]*value: Float\n/s,
    );
  });
});
