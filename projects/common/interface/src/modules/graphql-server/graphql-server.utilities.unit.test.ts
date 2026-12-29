import {
  Args,
  Field,
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
  InputType,
  ObjectType,
  Query,
  Resolver,
} from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  NumberedPageInfo,
  NumberedPageInput,
  PageInfo,
} from "./graphql-server.entities";
import { createContext, Numbered, Paginated } from "./graphql-server.utilities";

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

const TestItemPage = Numbered(TestItem);

@InputType()
class TestItemPageInput extends NumberedPageInput {
  @Field({ nullable: true })
  public flat?: boolean;
}

@Resolver()
class TestNumberedResolver {
  @Query(() => TestItemPage)
  public testItemPage(
    @Args("page", { type: () => TestItemPageInput }) page: TestItemPageInput,
  ): InstanceType<typeof TestItemPage> {
    const pageInfo = new NumberedPageInfo();
    pageInfo.count = 1;
    pageInfo.size = page.size ?? 10;
    pageInfo.page = page.page ?? 1;

    return { nodes: [], pageInfo, totalCount: 0 };
  }
}

describe("graphql server utilities suite", () => {
  describe(createContext, () => {
    it.each([
      ["one operation", { query: "{ health }" }],
      ["a list of ten", Array.from({ length: 10 })],
    ])("takes %s", (_name, body) => {
      expect(createContext({ request: { body }, response: {} })).toStrictEqual(
        {},
      );
    });

    it("refuses a longer list", () => {
      expect(() =>
        createContext({ request: { body: Array.from({ length: 11 }) } }),
      ).toThrow(
        "One request may list 10 operations. Send the rest in another.",
      );
    });
  });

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

  describe("numbered mixin factory", () => {
    it("builds a page of nodes with numbered page info and a total count", async () => {
      expect.hasAssertions();

      const { module } = await buildTestingModule(TestNumberedResolver, {
        imports: [GraphQLSchemaBuilderModule],
      });
      const schema = await module
        .get(GraphQLSchemaFactory)
        .create([TestNumberedResolver]);
      const page = schema.getType("TestItemPage");
      const fields = page && "getFields" in page ? page.getFields() : {};

      expect(Object.keys(fields).toSorted()).toStrictEqual([
        "nodes",
        "pageInfo",
        "totalCount",
      ]);
      expect(String(fields["nodes"]?.type)).toBe("[TestItem!]!");
      expect(String(fields["pageInfo"]?.type)).toBe("NumberedPageInfo!");
      expect(String(fields["totalCount"]?.type)).toBe("Int!");

      const info = schema.getType("NumberedPageInfo");

      expect(
        Object.keys(
          info && "getFields" in info ? info.getFields() : {},
        ).toSorted(),
      ).toStrictEqual(["count", "size", "page"].toSorted());
    });

    it("gives an input extending the page input its optional page and size", async () => {
      expect.hasAssertions();

      const { module } = await buildTestingModule(TestNumberedResolver, {
        imports: [GraphQLSchemaBuilderModule],
      });
      const schema = await module
        .get(GraphQLSchemaFactory)
        .create([TestNumberedResolver]);
      const input = schema.getType("TestItemPageInput");

      expect(
        Object.keys(
          input && "getFields" in input ? input.getFields() : {},
        ).toSorted(),
      ).toStrictEqual(["flat", "page", "size"]);
      expect(schema.getType("NumberedPageInput")).toBeUndefined();
      expect(
        Object.fromEntries(
          Object.values(
            input && "getFields" in input ? input.getFields() : {},
          ).map((field) => [field.name, String(field.type)]),
        ),
      ).toStrictEqual({ flat: "Boolean", page: "Int", size: "Int" });
    });

    it("names the page after the GraphQL type name it is given", async () => {
      expect.hasAssertions();

      const RenamedItemPage = Numbered(TestItem, "RenamedItem");

      @Resolver()
      class RenamedItemPageResolver {
        @Query(() => RenamedItemPage)
        public renamedItemPage(): InstanceType<typeof RenamedItemPage> {
          return { nodes: [], pageInfo: new NumberedPageInfo(), totalCount: 0 };
        }
      }

      const { module } = await buildTestingModule(RenamedItemPageResolver, {
        imports: [GraphQLSchemaBuilderModule],
      });
      const schema = await module
        .get(GraphQLSchemaFactory)
        .create([RenamedItemPageResolver]);

      expect(schema.getType("RenamedItemPage")).toBeDefined();
    });
  });
});
