import { Injectable } from "@nestjs/common";

import {
  createConnection,
  decodeOffsetCursor,
  encodeOffsetCursor,
} from "./graphql-server.utilities";

import type { Connection, Edge } from "./graphql-server.types";

/**
 * Injectable access to the Relay connection and offset cursor helpers, for a
 * provider that takes them as a dependency rather than as imports.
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
    return createConnection(parameters);
  }

  /** Reads the offset an opaque cursor encodes, or the default for none. */
  public decodeOffsetCursor(
    cursor?: null | string,
    defaultOffset?: number,
  ): number {
    return decodeOffsetCursor(cursor, defaultOffset);
  }

  /** Encodes an offset as an opaque cursor. */
  public encodeOffsetCursor(offset: number): string {
    return encodeOffsetCursor(offset);
  }
}
