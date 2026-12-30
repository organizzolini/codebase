import type { Repository } from "@codebase/lexico-db";

// 🏷️ Types

/** Query filters, ordering, and limits that pagination pushes down. */
export interface ConnectionQuery<Node extends IdentifiedEntity> {
  /** Builds a fresh query holding only the connection's filters, with no joins. */
  readonly filter: () => QueryBuilder<Node>;
  /** Loads one page's nodes by id, with the relations the connection exposes. */
  readonly load: (ids: string[]) => Promise<Node[]>;
  /** The expression ordered by before the id tiebreaker, such as `line.index`. */
  readonly sortKey: string;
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

/** Where a search looks, and how it narrows and orders. */
export interface SearchQuery<Node extends IdentifiedEntity> {
  /** The columns searched, such as `text.title`. */
  readonly columns: readonly string[];
  /** Loads one page's nodes by id. */
  readonly load: ConnectionQuery<Node>["load"];
  /** Keeps only the rows under one parent, when its id is given. */
  readonly parent?: {
    readonly id: null | string | undefined;
    readonly key: string;
  };
  /** Builds a fresh query over every row. */
  readonly rows: () => QueryBuilder<Node>;
  /** The expression ordered by before the id tiebreaker. */
  readonly sortKey: string;
}

/** A SQL condition and the parameters it binds. */
export interface SqlCondition {
  readonly parameters: Record<string, unknown>;
  readonly sql: string;
}
