import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { Injectable, Module } from "@nestjs/common";
import {
  Field,
  GRAPHQL_MODULE_OPTIONS,
  ObjectType,
  Query,
  Resolver,
} from "@nestjs/graphql";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphqlSchemaService } from "./graphql-schema.service";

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

describe(GraphqlSchemaService, () => {
  const service = new GraphqlSchemaService();

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GraphqlSchemaService);

    expect(instance).toBeInstanceOf(GraphqlSchemaService);
  });

  describe("findResolvers", () => {
    it("finds the resolvers a module provides and leaves other providers out", () => {
      expect.hasAssertions();

      const { FirstResolver, OuterModule } = createFixtures();

      @ObjectType()
      class Item {
        @Field()
        public id!: string;
      }

      @Resolver(() => Item)
      class TypedResolver {}

      @Module({ imports: [OuterModule], providers: [TypedResolver] })
      class HostModule {}

      expect(service.findResolvers(HostModule)).toStrictEqual([
        TypedResolver,
        FirstResolver,
      ]);
    });

    it("follows imported modules, dynamic ones included, once each", () => {
      expect.hasAssertions();

      const { FirstResolver, InnerModule, OuterModule, SecondResolver } =
        createFixtures();

      @Module({
        imports: [{ module: InnerModule }, InnerModule, OuterModule],
      })
      class RootModule {}

      expect(service.findResolvers(RootModule)).toStrictEqual([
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
        service.findResolvers({ imports: [OuterModule], module: HostModule }),
      ).toStrictEqual([FirstResolver]);
    });

    it("skips an import that holds no module", () => {
      expect.hasAssertions();

      const { InnerModule } = createFixtures();

      @Module({ imports: [Promise.resolve(InnerModule) as never] })
      class RootModule {}

      expect(service.findResolvers(RootModule)).toStrictEqual([]);
    });
  });

  describe("findSettings", () => {
    it("finds the options a dynamic module provides for GraphQLModule", () => {
      expect.hasAssertions();

      const settings = { buildSchemaOptions: {} };

      @Injectable()
      class Unrelated {}

      @Module({})
      class GraphqlHostModule {}

      @Module({
        imports: [
          {
            module: GraphqlHostModule,
            providers: [
              Unrelated,
              { provide: GRAPHQL_MODULE_OPTIONS, useValue: settings },
            ],
          },
        ],
      })
      class RootModule {}

      expect(service.findSettings(RootModule)).toBe(settings);
    });

    it("refuses a root module that imports no GraphQLModule", () => {
      expect.hasAssertions();

      @Module({})
      class RootModule {}

      expect(() => service.findSettings(RootModule)).toThrow(
        "imports no GraphQLModule.forRoot",
      );
    });
  });

  describe("load", () => {
    it("loads the class a file exports under a name", async () => {
      expect.hasAssertions();

      const directory = await mkdtemp(path.join(tmpdir(), "schema-load-"));
      const file = path.join(directory, "api.module.mjs");
      await writeFile(file, "export class ApiModule {}\n");

      try {
        await expect(service.load(file, "ApiModule")).resolves.toBeTypeOf(
          "function",
        );
        await expect(service.load(file, "Missing")).rejects.toThrow(
          "exports no class named Missing",
        );
      } finally {
        await rm(directory, { force: true, recursive: true });
      }
    });
  });

  describe("print", () => {
    it("prints the queries the resolvers define under NestJS's header", async () => {
      expect.hasAssertions();

      const { InnerModule, OuterModule } = createFixtures();

      @Module({ imports: [OuterModule, InnerModule] })
      class RootModule {}

      const schema = await service.print(RootModule);

      expect(schema).toContain("first: Boolean!");
      expect(schema).toContain("second: Boolean!");
      expect(schema.startsWith("# ----")).toBe(true);
    });

    it("prints the orphaned types the options name, which no resolver does", async () => {
      expect.hasAssertions();

      @ObjectType()
      class Orphan {
        @Field()
        public name!: string;
      }

      @Resolver()
      class OnlyResolver {
        @Query(() => Boolean)
        public only(): boolean {
          return true;
        }
      }

      @Module({ providers: [OnlyResolver] })
      class RootModule {}

      const schema = await service.print(RootModule, {
        buildSchemaOptions: { orphanedTypes: [Orphan] },
      });

      expect(schema).toContain("type Orphan");
    });
  });

  describe("sorting", () => {
    it("lists fields in name order when the settings sort the schema, however the resolvers load", async () => {
      expect.hasAssertions();

      @Resolver()
      class SecondResolver {
        @Query(() => Boolean)
        public second(): boolean {
          return true;
        }
      }

      @Resolver()
      class FirstResolver {
        @Query(() => Boolean)
        public first(): boolean {
          return true;
        }
      }

      @Module({ providers: [SecondResolver, FirstResolver] })
      class RootModule {}

      const sorted = await service.print(RootModule, { sortSchema: true });
      const unsorted = await service.print(RootModule);

      expect(sorted.indexOf("first:")).toBeLessThan(sorted.indexOf("second:"));
      expect(unsorted.indexOf("second:")).toBeLessThan(
        unsorted.indexOf("first:"),
      );
    });
  });

  describe("files", () => {
    let directory: string;
    let file: string;

    beforeEach(async () => {
      directory = await mkdtemp(path.join(tmpdir(), "schema-service-"));
      file = path.join(directory, "schema.gql");
    });

    afterEach(async () => {
      await rm(directory, { force: true, recursive: true });
    });

    it("writes the schema to the file", async () => {
      expect.hasAssertions();

      await service.write(file, "type Query {}\n");

      await expect(readFile(file, "utf8")).resolves.toBe("type Query {}\n");
    });

    it("finds a file that holds the schema current", async () => {
      expect.hasAssertions();

      await writeFile(file, "type Query {}\n");

      await expect(service.isCurrent(file, "type Query {}\n")).resolves.toBe(
        true,
      );
    });

    it("finds a file that differs stale", async () => {
      expect.hasAssertions();

      await writeFile(file, "type Query { old: Int }\n");

      await expect(service.isCurrent(file, "type Query {}\n")).resolves.toBe(
        false,
      );
    });

    it("finds a missing file stale", async () => {
      expect.hasAssertions();

      await expect(service.isCurrent(file, "type Query {}\n")).resolves.toBe(
        false,
      );
    });
  });
});
