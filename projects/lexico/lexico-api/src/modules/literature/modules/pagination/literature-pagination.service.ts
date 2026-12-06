import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";

import { ENTITY_ID_PATTERN, LOAD_CHUNK_SIZE } from "../../literature.constants";

import type { PaginationArguments } from "../../../search/modules/search-arguments/pagination-arguments.entities";
import type {
  ConnectionQuery,
  CursorClaim,
  CursorPosition,
  IdentifiedEntity,
  PageLimits,
  PageRead,
  PageReadRow,
  SqlCondition,
} from "../../literature.types";
import type { Connection } from "@codebase/interface";

/**
 * Pages a filtered query into a Relay connection in SQL, reading and writing its cursors.
 */
@Injectable()
export class LiteraturePaginationService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔏 Private Methods

  /**
   * Reads the row a cursor claims to name, or null when the cursor is absent or
   * not one the connection hands out.
   */
  private decodeCursor<
    Node extends IdentifiedEntity,
    Row extends IdentifiedEntity,
  >(
    query: ConnectionQuery<Node, Row>,
    cursor: null | string | undefined,
  ): CursorClaim | null {
    if (query.cursor === undefined) {
      const id = this.readCursorId(cursor);
      return id === null ? null : { id };
    }
    return typeof cursor === "string" ? query.cursor.decode(cursor) : null;
  }

  /** Encodes the cursor a connection hands out for the row at a position. */
  private encodeCursor<
    Node extends IdentifiedEntity,
    Row extends IdentifiedEntity,
  >(query: ConnectionQuery<Node, Row>, position: CursorPosition): string {
    return query.cursor === undefined
      ? this.graphqlServerService.toCursor({ id: position.id })
      : query.cursor.encode(position);
  }

  /**
   * Loads a page's entities in chunks, keeping page order, so no statement binds too many ids for Postgres.
   */
  private async loadInOrder<
    Node extends IdentifiedEntity,
    Row extends IdentifiedEntity,
  >(
    query: ConnectionQuery<Node, Row>,
    positions: readonly CursorPosition[],
  ): Promise<Node[]> {
    if (positions.length === 0) {
      return [];
    }

    const chunks: CursorPosition[][] = [];
    for (let start = 0; start < positions.length; start += LOAD_CHUNK_SIZE) {
      chunks.push(positions.slice(start, start + LOAD_CHUNK_SIZE));
    }
    const loaded = await Promise.all(
      chunks.map(async (chunk) =>
        query.load(
          chunk.map((position) => position.id),
          new Map(chunk.map((position) => [position.id, position.key])),
        ),
      ),
    );
    const byId = new Map(loaded.flat().map((node) => [node.id, node]));
    return positions.flatMap((position) => {
      const node = byId.get(position.id);
      return node === undefined ? [] : [node];
    });
  }

  /**
   * Reads a page's needs from a filtered query in one statement, so the filter runs once.
   */
  private async readPage<
    Node extends IdentifiedEntity,
    Row extends IdentifiedEntity,
  >(
    query: ConnectionQuery<Node, Row>,
    page: {
      readonly after: CursorClaim | null;
      readonly before: CursorClaim | null;
      readonly limits: PageLimits;
    },
  ): Promise<PageRead> {
    const { limits } = page;
    const builder = query.filter();
    const filtered = builder
      .select(`${builder.alias}.id`, "id")
      .addSelect(query.sortKey, "key");
    const after = this.selectClaimedRow("after", page.after);
    const before = this.selectClaimedRow("before", page.before);
    const fromBack = limits.first === null && limits.last !== null;
    const direction = fromBack ? "DESC" : "ASC";
    const limit = limits.first ?? limits.last;
    const statement = [
      `WITH "filtered" AS MATERIALIZED (${filtered.getQuery()}),`,
      `"after" AS (${after.sql}),`,
      `"before" AS (${before.sql})`,
      `SELECT (SELECT COUNT(*) FROM "filtered") AS "totalCount",`,
      `(SELECT json_build_object('id', "id", 'key', "key") FROM "after") AS "after",`,
      `(SELECT json_build_object('id', "id", 'key', "key") FROM "before") AS "before",`,
      `EXISTS (SELECT 1 FROM "filtered" WHERE ("key", "id") < (SELECT "key", "id" FROM "before")) AS "hasRowBefore",`,
      `(SELECT COALESCE(json_agg(json_build_object('id', "page"."id", 'key', "page"."key") ORDER BY "page"."key" ${direction}, "page"."id" ${direction}), '[]'::json)`,
      `FROM (SELECT "id", "key" FROM "filtered"`,
      `WHERE (NOT EXISTS (SELECT 1 FROM "after") OR ("key", "id") > (SELECT "key", "id" FROM "after"))`,
      `AND (NOT EXISTS (SELECT 1 FROM "before") OR ("key", "id") < (SELECT "key", "id" FROM "before"))`,
      `ORDER BY "key" ${direction}, "id" ${direction}${limit === null ? "" : ` LIMIT ${String(limit + 1)}`}) "page") AS "window"`,
    ].join(" ");
    const [sql, parameters]: [string, unknown[]] =
      builder.dataSource.driver.escapeQueryWithParameters(statement, {
        ...filtered.getParameters(),
        ...after.parameters,
        ...before.parameters,
      });
    const [row] = await builder.dataSource.query<PageReadRow[]>(
      sql,
      parameters,
    );

    return {
      after: row?.after ?? null,
      before: row?.before ?? null,
      hasRowBefore: row?.hasRowBefore ?? false,
      totalCount: Number(row?.totalCount ?? 0),
      window: fromBack ? (row?.window ?? []).toReversed() : (row?.window ?? []),
    };
  }

  /**
   * Selects the filtered row a cursor claims, as a CTE holding that row or none, matched by id and any claimed sort key.
   */
  private selectClaimedRow(
    name: "after" | "before",
    claim: CursorClaim | null,
  ): SqlCondition {
    if (claim === null) {
      return {
        parameters: {},
        sql: `SELECT "id", "key" FROM "filtered" WHERE FALSE`,
      };
    }

    const keyed = "key" in claim;
    return {
      parameters: {
        [`${name}CursorId`]: claim.id,
        [`${name}CursorKey`]: claim.key,
      },
      sql: `SELECT "id", "key" FROM "filtered" WHERE "id" = :${name}CursorId${keyed ? ` AND "key" = :${name}CursorKey` : ""}`,
    };
  }

  // 🌎 Public Methods

  /** Returns a connection holding no edges and counting nothing. */
  public createEmptyConnection<T>(): Connection<T> {
    return this.graphqlServerService.createConnection<T>({
      edges: [],
      hasNextPage: false,
      hasPreviousPage: false,
      totalCount: 0,
    });
  }

  /**
   * Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results. Unknown cursors are ignored; `first` applies before `last`.
   */
  public async paginateQuery<
    Node extends IdentifiedEntity,
    Row extends IdentifiedEntity = Node,
  >(
    query: ConnectionQuery<Node, Row>,
    pagination: PaginationArguments = {},
  ): Promise<Connection<Node>> {
    const limits: PageLimits = {
      first: this.readCount(pagination.first),
      last: this.readCount(pagination.last),
    };
    const read = await this.readPage(query, {
      after: this.decodeCursor(query, pagination.after),
      before: this.decodeCursor(query, pagination.before),
      limits,
    });
    const page = this.slicePage(read.window, limits);
    const nodes = await this.loadInOrder(query, page.ids);
    const keys = new Map(
      page.ids.map((position) => [position.id, position.key]),
    );
    const startsAfterFirstRow =
      read.after !== null && (read.before === null || read.hasRowBefore);

    return this.graphqlServerService.createConnection<Node>({
      edges: nodes.map((node) =>
        this.graphqlServerService.createEdge(
          node,
          this.encodeCursor(query, { id: node.id, key: keys.get(node.id) }),
        ),
      ),
      hasNextPage: read.before !== null || page.hasNext,
      hasPreviousPage: page.hasPrevious || startsAfterFirstRow,
      totalCount: read.totalCount,
    });
  }

  /** Reads a page count, treating an absent or negative count as no limit. */
  public readCount(count: null | number | undefined): null | number {
    return typeof count === "number" && count >= 0 ? count : null;
  }

  /**
   * Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
   */
  public readCursorId(cursor: null | string | undefined): null | string {
    const id = this.graphqlServerService.fromCursorSafe<null | {
      id?: unknown;
    }>(cursor)?.id;
    return typeof id === "string" &&
      ENTITY_ID_PATTERN.test(id) &&
      this.graphqlServerService.toCursor({ id }) === cursor
      ? id
      : null;
  }

  /**
   * Cuts a window's ids to `first` and then to `last`, flagging each cut, the
   * same way the original in-memory slicing did.
   */
  public slicePage<Item>(
    ids: readonly Item[],
    limits: PageLimits,
  ): { hasNext: boolean; hasPrevious: boolean; ids: Item[] } {
    let result = [...ids];
    let hasNext = false;
    let hasPrevious = false;

    if (limits.first !== null && result.length > limits.first) {
      result = result.slice(0, limits.first);
      hasNext = true;
    }
    if (limits.last !== null && result.length > limits.last) {
      result = result.slice(result.length - limits.last);
      hasPrevious = true;
    }

    return { hasNext, hasPrevious, ids: result };
  }
}
