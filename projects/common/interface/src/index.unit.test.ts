import { Module } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { GraphqlSchemaService } from "./modules/graphql-schema/graphql-schema.service";

import { LevelPage } from "./index";

/** An API that imports the package and answers with no attributes. */
@Resolver()
class QueryResolver {
  @Query(() => LevelPage)
  public level(): LevelPage {
    throw new Error("Only printed, never run.");
  }
}

@Module({ providers: [QueryResolver] })
class LevelTestModule {}

// NestJS prints every type a registered class refers to, used or not, so the
// attribute outputs stay out of this entry.
describe("package entry", () => {
  it("adds no attribute types to an API that imports it", async () => {
    expect.hasAssertions();

    const sdl = await new GraphqlSchemaService().print(LevelTestModule);

    expect(sdl).not.toMatch(/(type|enum) (Attribute|Filter|CatalogLimits)/);
  });
});
