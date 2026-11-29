import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { Injectable, Module } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SchemaService } from "./schema.service";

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

describe(SchemaService, () => {
  const service = new SchemaService();

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SchemaService);

    expect(instance).toBeInstanceOf(SchemaService);
  });

  describe("findResolvers", () => {
    it("finds the resolvers a module provides and leaves other providers out", () => {
      expect.hasAssertions();

      const { FirstResolver, OuterModule } = createFixtures();

      expect(service.findResolvers(OuterModule)).toStrictEqual([FirstResolver]);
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
