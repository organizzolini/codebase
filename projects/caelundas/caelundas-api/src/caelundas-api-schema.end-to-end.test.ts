import { createRequire } from "node:module";

import { GraphQLSchemaHost } from "@nestjs/graphql";
import { Test } from "@nestjs/testing";
import { describe, expect, it } from "vitest";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { NoDatabaseModule } from "../testing/no-database.module";

import { CaelundasApiModule } from "./caelundas-api.module";

import type { printSchema as printSchemaFunction } from "graphql";

/**
 * `graphql` as NestJS loads it. An ES import would give this test a second copy
 * of the package, and the schema is rejected as coming from another realm.
 */
const { printSchema } = createRequire(import.meta.url)("graphql") as {
  printSchema: typeof printSchemaFunction;
};

describe("caelundas api schema end-to-end suite", () => {
  it("matches the committed schema that web codegen reads", async () => {
    expect.hasAssertions();

    // The schema is built from the resolvers alone, so the root module boots without Postgres.
    const module = await Test.createTestingModule({
      imports: [CaelundasApiModule],
    })
      .overrideModule(CaelundasDatabaseModule)
      .useModule(NoDatabaseModule)
      .compile();
    const application = module.createNestApplication();

    try {
      await application.init();

      const { schema } = application.get(GraphQLSchemaHost);

      await expect(printSchema(schema)).toMatchFileSnapshot(
        "./caelundas-api-schema.gql",
      );
    } finally {
      await application.close();
    }
  });
});
