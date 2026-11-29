import { Injectable, Module } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import {
  findResolvers,
  printApiSchema,
} from "./caelundas-api-schema.utilities";

import type { Type } from "@nestjs/common";

/**
 * Builds two resolvers, a plain service, and the modules that provide them,
 * since decorators need each class defined before the one that lists it.
 */
function createFixtures(): Record<
  | "FirstResolver"
  | "InnerModule"
  | "OuterModule"
  | "PlainService"
  | "SecondResolver",
  Type
> {
  @Resolver()
  class FirstResolver {
    @Query(() => Boolean)
    public first(): boolean {
      return true;
    }
  }

  @Resolver()
  class SecondResolver {
    @Query(() => Boolean)
    public second(): boolean {
      return true;
    }
  }

  @Injectable()
  class PlainService {}

  @Module({ providers: [SecondResolver] })
  class InnerModule {}

  @Module({ providers: [FirstResolver, PlainService] })
  class OuterModule {}

  return {
    FirstResolver,
    InnerModule,
    OuterModule,
    PlainService,
    SecondResolver,
  };
}

describe("caelundas api schema utilities suite", () => {
  describe(findResolvers, () => {
    it("finds the resolvers a module provides and leaves other providers out", () => {
      expect.hasAssertions();

      const { FirstResolver, OuterModule } = createFixtures();

      expect(findResolvers(OuterModule)).toStrictEqual([FirstResolver]);
    });

    it("follows imported modules, dynamic ones included, once each", () => {
      expect.hasAssertions();

      const { FirstResolver, InnerModule, OuterModule, SecondResolver } =
        createFixtures();

      @Module({
        imports: [{ module: InnerModule }, InnerModule, OuterModule],
      })
      class RootModule {}

      expect(findResolvers(RootModule)).toStrictEqual([
        SecondResolver,
        FirstResolver,
      ]);
    });

    it("follows the imports a dynamic module lists itself", () => {
      expect.hasAssertions();

      const { FirstResolver, OuterModule } = createFixtures();

      @Module({})
      class HostModule {}

      expect(
        findResolvers({ imports: [OuterModule], module: HostModule }),
      ).toStrictEqual([FirstResolver]);
    });

    it("skips an import that holds no module", () => {
      expect.hasAssertions();

      const { InnerModule } = createFixtures();

      @Module({ imports: [Promise.resolve(InnerModule) as never] })
      class RootModule {}

      expect(findResolvers(RootModule)).toStrictEqual([]);
    });
  });

  describe(printApiSchema, () => {
    it("prints the queries the resolvers define, ending in a newline", async () => {
      expect.hasAssertions();

      const { InnerModule, OuterModule } = createFixtures();

      @Module({ imports: [OuterModule, InnerModule] })
      class RootModule {}

      const schema = await printApiSchema(RootModule);

      expect(schema).toContain("first: Boolean!");
      expect(schema).toContain("second: Boolean!");
      expect(schema.endsWith("}\n")).toBe(true);
    });
  });
});
