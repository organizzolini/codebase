import { Injectable } from "@nestjs/common";

import { PageInfo } from "./graphql-server.entities";

import type {
  Connection,
  DeletableEntityFields,
  DeletableFields,
  Edge,
} from "./graphql-server.types";

/**
 * Injectable Relay connection, cursor, and entity-to-GraphQL mapping helpers
 * an API builds its paginated queries and resolvers from.
 */
@Injectable()
export class GraphqlServerService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Creates a Relay connection from its edges, page flags, and total count. */
  public createConnection<T>(parameters: {
    edges: Edge<T>[];
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    totalCount: number;
  }): Connection<T> {
    const pageInfo = new PageInfo();
    pageInfo.hasNextPage = parameters.hasNextPage;
    pageInfo.hasPreviousPage = parameters.hasPreviousPage;
    pageInfo.startCursor =
      parameters.edges.length > 0 ? parameters.edges[0]?.cursor : undefined;
    pageInfo.endCursor =
      parameters.edges.length > 0 ? parameters.edges.at(-1)?.cursor : undefined;

    return {
      edges: parameters.edges,
      pageInfo,
      totalCount: parameters.totalCount,
    };
  }

  /** Creates a Relay edge from a node and an encoded cursor string. */
  public createEdge<T>(node: T, cursor: string): Edge<T> {
    return { cursor, node };
  }

  /** Reads the offset an opaque cursor encodes, or the default for none. */
  public decodeOffsetCursor(cursor?: null | string, defaultOffset = 0): number {
    const decoded = this.fromCursorSafe<{ offset?: number }>(cursor);
    if (
      decoded !== null &&
      typeof decoded.offset === "number" &&
      decoded.offset >= 0
    ) {
      return decoded.offset;
    }
    return defaultOffset;
  }

  /** Encodes an offset as an opaque cursor, clamping it at zero. */
  public encodeOffsetCursor(offset: number): string {
    return this.toCursor({ offset: Math.max(0, offset) });
  }

  /** Decodes an opaque Base64 cursor string into structured data. */
  public fromCursor<T = unknown>(
    cursor: string,
    parse?: (value: unknown) => T,
  ): T {
    const jsonString = Buffer.from(cursor, "base64url").toString("utf8");
    if (parse !== undefined) {
      return parse(JSON.parse(jsonString));
    }
    return JSON.parse(jsonString) as T;
  }

  /** Decodes a cursor, returning null if it is invalid, null, or undefined. */
  public fromCursorSafe<T = unknown>(
    cursor?: null | string,
    parse?: (value: unknown) => T,
  ): null | T {
    if (cursor === undefined || cursor === null || cursor.length === 0) {
      return null;
    }
    try {
      return this.fromCursor<T>(cursor, parse);
    } catch {
      return null;
    }
  }

  /** Maps each node of a connection, keeping its cursors and page info. */
  public mapConnection<Node, Mapped>(
    connection: Connection<Node>,
    map: (node: Node) => Mapped,
  ): Connection<Mapped> {
    return {
      edges: connection.edges.map((edge) =>
        this.createEdge(map(edge.node), edge.cursor),
      ),
      pageInfo: connection.pageInfo,
      totalCount: connection.totalCount,
    };
  }

  /**
   * Maps a nullable to-one relation, keeping `null` and leaving one its query
   * did not join unset.
   */
  public mapNullableRelation<Entity extends object, Mapped>(
    relation: Entity | null | undefined,
    map: (relation: Entity) => Mapped,
  ): Mapped | null | undefined {
    return relation === null ? null : this.mapRelation(relation, map);
  }

  /** Maps a nullable to-many relation to a Relay connection, keeping `null`. */
  public mapNullableRelationConnection<Entity extends object, Mapped>(
    relations: null | readonly Entity[] | undefined,
    map: (relation: Entity) => Mapped,
  ): Connection<Mapped> | null | undefined {
    return relations === null
      ? null
      : this.mapRelationConnection(relations, map);
  }

  /**
   * Maps a nullable to-many relation, keeping `null` and leaving one its
   * query did not join unset.
   */
  public mapNullableRelations<Entity extends object, Mapped>(
    relations: null | readonly Entity[] | undefined,
    map: (relation: Entity) => Mapped,
  ): Mapped[] | null | undefined {
    return relations === null ? null : this.mapRelations(relations, map);
  }

  /** Maps a to-one relation, leaving one its query did not join `undefined`. */
  public mapRelation<Entity extends object, Mapped>(
    relation: Entity | undefined,
    map: (relation: Entity) => Mapped,
  ): Mapped | undefined {
    return relation === undefined ? undefined : map(relation);
  }

  /** Maps a to-many relation to a Relay connection with offset cursors. */
  public mapRelationConnection<Entity extends object, Mapped>(
    relations: readonly Entity[] | undefined,
    map: (relation: Entity) => Mapped,
  ): Connection<Mapped> | undefined {
    if (relations === undefined) {
      return undefined;
    }

    return this.createConnection({
      edges: relations.map((relation, index) =>
        this.createEdge(map(relation), this.encodeOffsetCursor(index)),
      ),
      hasNextPage: false,
      hasPreviousPage: false,
      totalCount: relations.length,
    });
  }

  /** Maps each row of a to-many relation, leaving unjoined ones unset. */
  public mapRelations<Entity extends object, Mapped>(
    relations: readonly Entity[] | undefined,
    map: (relation: Entity) => Mapped,
  ): Mapped[] | undefined {
    return relations?.map((relation) => map(relation));
  }

  /** Encodes structured data into an opaque Base64 cursor string. */
  public toCursor(data: unknown): string {
    return Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
  }

  /** Copies the shared base columns every soft-deletable entity exposes. */
  public toDeletableFields(entity: DeletableEntityFields): DeletableFields {
    return {
      createdAt: entity.createdAt,
      createdBy: entity.createdBy,
      deletedAt: entity.deletedAt,
      deletedBy: entity.deletedBy,
      id: entity.id,
      updatedAt: entity.updatedAt,
      updatedBy: entity.updatedBy,
    };
  }
}
