import type { Repository } from "@codebase/lexico-db";

// 🏷️ Types

/** Reads cursors back into rows; unissued cursors are ignored. */
export interface ConnectionCursor {
  /**
   * Reads the id, and sort key if present, of the row a cursor names. Null when
   * the connection did not issue the cursor.
   */
  readonly decode: (cursor: string) => CursorClaim | null;
  /** Writes the cursor of the row at a position. */
  readonly encode: (position: CursorPosition) => string;
}

/** Query filters, ordering, and limits that pagination pushes down. */
export interface ConnectionQuery<
  Node extends IdentifiedEntity,
  Row extends IdentifiedEntity = Node,
> {
  /** How the connection's cursors are read and written; `{ id }` when absent. */
  readonly cursor?: ConnectionCursor;
  /** Builds a fresh query holding only the connection's filters, with no joins. */
  readonly filter: () => QueryBuilder<Row>;
  /**
   * Loads one page's nodes by id, with the relations the connection exposes,
   * given each row's sort key.
   */
  readonly load: (
    ids: string[],
    keys: ReadonlyMap<string, unknown>,
  ) => Promise<Node[]>;
  /** The expression ordered by before the id tiebreaker, such as `line.index`. */
  readonly sortKey: string;
}

/** A cursor's row: id, plus sort key if carried. */
export interface CursorClaim {
  readonly id: string;
  readonly key?: unknown;
}

/** Sort key and id of the row a cursor names. */
export interface CursorPosition {
  readonly id: string;
  readonly key: unknown;
}

/** An entity row with the string id every Relay cursor encodes. */
export interface IdentifiedEntity {
  id: string;
}

/** Page sizes; absent or negative counts mean no limit. */
export interface PageLimits {
  readonly first: null | number;
  readonly last: null | number;
}

/** A page statement's cursor rows and the window between them. */
export interface PageRead {
  readonly after: CursorPosition | null;
  readonly before: CursorPosition | null;
  readonly hasRowBefore: boolean;
  readonly totalCount: number;
  readonly window: CursorPosition[];
}

/** The one row a page statement returns. */
export interface PageReadRow {
  readonly after: CursorPosition | null;
  readonly before: CursorPosition | null;
  readonly hasRowBefore: boolean;
  readonly totalCount: number | string;
  readonly window: CursorPosition[];
}

/** Relay forward and backward pagination fields accepted by internal services. */
export interface PaginationParameters {
  readonly after?: null | string;
  readonly before?: null | string;
  readonly first?: null | number;
  readonly last?: null | number;
}

/** The select query builder a repository of this entity creates. */
export type QueryBuilder<Entity extends IdentifiedEntity> = ReturnType<
  Repository<Entity>["createQueryBuilder"]
>;

/** A SQL condition and the parameters it binds. */
export interface SqlCondition {
  readonly parameters: Record<string, unknown>;
  readonly sql: string;
}
