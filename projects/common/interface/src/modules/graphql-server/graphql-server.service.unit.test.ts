import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphqlServerService } from "./graphql-server.service";

const service = new GraphqlServerService();

describe(GraphqlServerService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphqlServerService);

    expect(instance).toBeInstanceOf(GraphqlServerService);
  });

  describe("cursor encoding and decoding", () => {
    it("encodes and decodes an object payload", () => {
      expect.hasAssertions();

      const payload = {
        id: "123e4567-e89b-12d3-a456-426614174000",
        score: 0.95,
      };
      const cursor = service.toCursor(payload);

      expect(typeof cursor).toBe("string");
      expect(
        service.fromCursor<{ id: string; score: number }>(cursor),
      ).toStrictEqual(payload);
    });

    it("encodes and decodes primitive values", () => {
      expect.hasAssertions();

      const numberValue = 42;
      const cursor = service.toCursor(numberValue);

      expect(service.fromCursor<number>(cursor)).toBe(numberValue);
    });

    it("encodes and decodes strings", () => {
      expect.hasAssertions();

      const text = "sample:cursor:123";
      const cursor = service.toCursor(text);

      expect(service.fromCursor<string>(cursor)).toBe(text);
    });

    it("transforms decoded payload when parser function is provided", () => {
      expect.hasAssertions();

      const cursor = service.toCursor({ count: 5 });
      const result = service.fromCursor(cursor, (value) => {
        const object_ = value as { count: number };
        return object_.count * 2;
      });

      expect(result).toBe(10);
    });
  });

  describe("safe cursor decoding", () => {
    it("returns null for undefined, null, or empty string", () => {
      expect.hasAssertions();
      expect(service.fromCursorSafe(undefined)).toBeNull();
      expect(service.fromCursorSafe(null)).toBeNull();
      expect(service.fromCursorSafe("")).toBeNull();
    });

    it("returns null for invalid cursor format or malformed json", () => {
      expect.hasAssertions();

      const invalidJsonCursor = Buffer.from("plain text", "utf8").toString(
        "base64url",
      );

      expect(service.fromCursorSafe("invalid-base64-%%%")).toBeNull();
      expect(service.fromCursorSafe(invalidJsonCursor)).toBeNull();
    });

    it("decodes valid cursor", () => {
      expect.hasAssertions();

      const payload = { test: true };
      const cursor = service.toCursor(payload);

      expect(service.fromCursorSafe<{ test: boolean }>(cursor)).toStrictEqual(
        payload,
      );

      const parsedResult = service.fromCursorSafe(cursor, (value) => {
        const object_ = value as { test: boolean };
        return object_.test ? "ok" : "fail";
      });

      expect(parsedResult).toBe("ok");
    });
  });

  describe("relay factory helpers", () => {
    it("creates an edge with node and cursor and creates edge instances directly", () => {
      expect.hasAssertions();

      const edge = service.createEdge({ id: "1" }, "cursor-1");

      expect(edge).toStrictEqual({ cursor: "cursor-1", node: { id: "1" } });
    });

    it("creates a connection with populated edges and cursor range", () => {
      expect.hasAssertions();

      const edge1 = service.createEdge({ id: "1" }, "cursor-1");
      const edge2 = service.createEdge({ id: "2" }, "cursor-2");
      const connection = service.createConnection({
        edges: [edge1, edge2],
        hasNextPage: true,
        hasPreviousPage: false,
        totalCount: 2,
      });

      expect(connection.edges).toHaveLength(2);
      expect(connection.pageInfo.hasNextPage).toBe(true);
      expect(connection.pageInfo.hasPreviousPage).toBe(false);
      expect(connection.pageInfo.startCursor).toBe("cursor-1");
      expect(connection.pageInfo.endCursor).toBe("cursor-2");
      expect(connection.totalCount).toBe(2);
    });

    it("creates a connection with empty edges and undefined cursors", () => {
      expect.hasAssertions();

      const connection = service.createConnection({
        edges: [],
        hasNextPage: false,
        hasPreviousPage: false,
        totalCount: 0,
      });

      expect(connection.edges).toHaveLength(0);
      expect(connection.pageInfo.startCursor).toBeUndefined();
      expect(connection.pageInfo.endCursor).toBeUndefined();
      expect(connection.totalCount).toBe(0);
    });
  });

  describe("offset cursor helpers", () => {
    it("encodes and decodes offset cursors", () => {
      expect.hasAssertions();

      const cursor = service.encodeOffsetCursor(25);

      expect(service.decodeOffsetCursor(cursor)).toBe(25);
    });

    it("clamps negative offsets to zero on encode", () => {
      expect.hasAssertions();

      const cursor = service.encodeOffsetCursor(-10);

      expect(service.decodeOffsetCursor(cursor)).toBe(0);
    });

    it("returns default offset when cursor is missing or empty", () => {
      expect.hasAssertions();
      expect(service.decodeOffsetCursor(undefined, 10)).toBe(10);
      expect(service.decodeOffsetCursor(null, 15)).toBe(15);
      expect(service.decodeOffsetCursor("", 20)).toBe(20);
      expect(service.decodeOffsetCursor()).toBe(0);
    });

    it("returns default offset when cursor does not contain valid offset number", () => {
      expect.hasAssertions();

      const invalidPayloadCursor = service.toCursor({ wrong: "field" });
      const negativeOffsetCursor = service.toCursor({ offset: -5 });
      const invalidJsonCursor = Buffer.from("plain text", "utf8").toString(
        "base64url",
      );

      expect(service.decodeOffsetCursor(invalidPayloadCursor, 5)).toBe(5);
      expect(service.decodeOffsetCursor(negativeOffsetCursor, 5)).toBe(5);
      expect(service.decodeOffsetCursor(invalidJsonCursor, 5)).toBe(5);
    });
  });

  describe("graphql mapping helpers", () => {
    /** Labels an item, standing in for an entity-to-GraphQL mapper. */
    function toLabel(item: { readonly value: number }): string {
      return `item ${item.value}`;
    }

    it("maps each connection node, keeping its cursors and page information", () => {
      expect.hasAssertions();

      const connection = service.createConnection({
        edges: [
          service.createEdge({ value: 1 }, "first"),
          service.createEdge({ value: 2 }, "second"),
        ],
        hasNextPage: true,
        hasPreviousPage: false,
        totalCount: 5,
      });

      expect(service.mapConnection(connection, toLabel)).toStrictEqual({
        edges: [
          { cursor: "first", node: "item 1" },
          { cursor: "second", node: "item 2" },
        ],
        pageInfo: connection.pageInfo,
        totalCount: 5,
      });
    });

    it("maps a loaded to-one relation and keeps a null or unloaded one", () => {
      expect.hasAssertions();

      const unloaded: undefined | { readonly value: number } = undefined;

      expect(service.mapRelation({ value: 3 }, toLabel)).toBe("item 3");
      expect(service.mapRelation(unloaded, toLabel)).toBeUndefined();
      expect(service.mapNullableRelation({ value: 4 }, toLabel)).toBe("item 4");
      expect(service.mapNullableRelation(null, toLabel)).toBeNull();
      expect(service.mapNullableRelation(unloaded, toLabel)).toBeUndefined();
    });

    it("maps a loaded to-many relation and keeps a null or unloaded one", () => {
      expect.hasAssertions();

      const unloaded: undefined | { readonly value: number }[] = undefined;

      expect(
        service.mapRelations([{ value: 1 }, { value: 2 }], toLabel),
      ).toStrictEqual(["item 1", "item 2"]);
      expect(service.mapRelations(unloaded, toLabel)).toBeUndefined();
      expect(
        service.mapNullableRelations([{ value: 5 }], toLabel),
      ).toStrictEqual(["item 5"]);
      expect(service.mapNullableRelations(null, toLabel)).toBeNull();
      expect(service.mapNullableRelations(unloaded, toLabel)).toBeUndefined();
    });

    it("maps a to-many relation to a connection and keeps a null or unloaded one", () => {
      expect.hasAssertions();

      const unloaded: undefined | { readonly value: number }[] = undefined;
      const connection = service.mapRelationConnection(
        [{ value: 1 }, { value: 2 }],
        toLabel,
      );

      expect(connection?.totalCount).toBe(2);
      expect(connection?.edges.map((edge) => edge.node)).toStrictEqual([
        "item 1",
        "item 2",
      ]);
      expect(connection?.edges.map((edge) => edge.cursor)).toStrictEqual([
        service.encodeOffsetCursor(0),
        service.encodeOffsetCursor(1),
      ]);
      expect(connection?.pageInfo.hasNextPage).toBe(false);
      expect(service.mapRelationConnection(unloaded, toLabel)).toBeUndefined();
      expect(
        service.mapNullableRelationConnection([{ value: 5 }], toLabel)
          ?.totalCount,
      ).toBe(1);
      expect(service.mapNullableRelationConnection(null, toLabel)).toBeNull();
      expect(
        service.mapNullableRelationConnection(unloaded, toLabel),
      ).toBeUndefined();
    });
  });

  describe("deletable fields", () => {
    it("copies exactly the shared base columns of a soft-deletable entity", () => {
      expect.hasAssertions();

      const createdAt = new Date("2025-01-01T00:00:00Z");
      const updatedAt = new Date("2025-01-02T00:00:00Z");
      const entity = {
        createdAt,
        createdBy: "creator",
        deletedAt: null,
        deletedBy: null,
        id: "row-1",
        internal: "database only",
        updatedAt,
        updatedBy: null,
      };

      expect(service.toDeletableFields(entity)).toStrictEqual({
        createdAt,
        createdBy: "creator",
        deletedAt: null,
        deletedBy: null,
        id: "row-1",
        updatedAt,
        updatedBy: null,
      });
    });
  });
});
