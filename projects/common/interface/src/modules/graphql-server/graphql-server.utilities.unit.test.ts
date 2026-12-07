import {
  Field,
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
  ObjectType,
  Query,
  Resolver,
} from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PageInfo } from "./graphql-server.entities";
import { Paginated } from "./graphql-server.utilities";

import type { Connection } from "./graphql-server.types";

@ObjectType()
class TestItem {
  @Field()
  public id!: string;

  @Field()
  public name!: string;
}

const TestItemConnection = Paginated(TestItem);

const RenamedItemConnection = Paginated(TestItem, "RenamedItem");

@Resolver()
class RenamedItemResolver {
  @Query(() => RenamedItemConnection)
  public renamedItems(): InstanceType<typeof RenamedItemConnection> {
    return { edges: [], pageInfo: new PageInfo(), totalCount: 0 };
  }
}

@Resolver()
class TestRelayResolver {
  @Query(() => TestItemConnection)
  public testItems(): InstanceType<typeof TestItemConnection> {
    const pageInfo = new PageInfo();
    pageInfo.hasNextPage = false;
    pageInfo.hasPreviousPage = false;
    pageInfo.startCursor = "start";
    pageInfo.endCursor = "end";

    return {
      edges: [{ cursor: "cursor-1", node: { id: "1", name: "item" } }],
      pageInfo,
      totalCount: 1,
    };
  }
}

describe("relay pagination mixins suite", () => {
  describe("paginated mixin factory", () => {
    it("generates a connection class for a given object type", () => {
      expect.hasAssertions();
      expect(TestItemConnection).toBeDefined();
      expect(typeof TestItemConnection).toBe("function");

      const ConnectionClass =
        TestItemConnection as unknown as new () => Connection<TestItem>;
      const connection: Connection<TestItem> = new ConnectionClass();
      const pageInfo = new PageInfo();
      pageInfo.hasNextPage = false;
      pageInfo.hasPreviousPage = false;
      connection.edges = [];
      connection.pageInfo = pageInfo;
      connection.totalCount = 0;

      expect(connection.totalCount).toBe(0);
      expect(connection.edges).toHaveLength(0);
    });

    it("generates GraphQL schema with relay connection and page info types", async () => {
      expect.hasAssertions();

      const { module } = await buildTestingModule(TestRelayResolver, {
        imports: [GraphQLSchemaBuilderModule],
      });

      const schemaFactory = module.get(GraphQLSchemaFactory);
      const schema = await schemaFactory.create([TestRelayResolver]);

      expect(schema).toBeDefined();
      expect(schema.getType("TestItemConnection")).toBeDefined();
      expect(schema.getType("TestItemEdge")).toBeDefined();
      expect(schema.getType("PageInfo")).toBeDefined();
      expect(schema.getQueryType()?.getFields()["testItems"]).toBeDefined();
    });
  });

  describe("page info model", () => {
    it("can be instantiated and holds pagination fields", () => {
      expect.hasAssertions();

      const pageInfo = new PageInfo();
      pageInfo.hasNextPage = true;
      pageInfo.hasPreviousPage = false;
      pageInfo.startCursor = "start-123";
      pageInfo.endCursor = "end-456";

      expect(pageInfo.hasNextPage).toBe(true);
      expect(pageInfo.hasPreviousPage).toBe(false);
      expect(pageInfo.startCursor).toBe("start-123");
      expect(pageInfo.endCursor).toBe("end-456");
    });
  });

  describe("paginated mixin naming", () => {
    it("names the connection and edge after the GraphQL type name it is given", async () => {
      expect.hasAssertions();

      const { module } = await buildTestingModule(RenamedItemResolver, {
        imports: [GraphQLSchemaBuilderModule],
      });
      const schema = await module
        .get(GraphQLSchemaFactory)
        .create([RenamedItemResolver]);

      expect(schema.getType("RenamedItemConnection")).toBeDefined();
      expect(schema.getType("RenamedItemEdge")).toBeDefined();
      expect(schema.getType("TestItemConnection")).toBeUndefined();
    });
  });
});
