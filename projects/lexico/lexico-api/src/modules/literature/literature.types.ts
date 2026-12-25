import type {
  CursorPosition,
  IdentifiedEntity,
  PaginationParameters,
  QueryBuilder,
} from "../pagination/pagination.types";
import type { Repository, Text } from "@codebase/lexico-db";

// 🏷️ Types

/** A text's ancestor link: origin, ancestor, and distance. */
export interface AncestorLink {
  readonly ancestorId: string;
  readonly depth: number;
  readonly origin: string;
}

/** The `Author` columns the API does not expose: its unstructured ingestion metadata. */
export type AuthorDatabaseOnlyField = "metadata";

/** The `Author` relation resolvers expose: texts, in title order. */
export type AuthorResolvedField = "texts";

/** One parent's page of batched children, such as `tokens(first: 20)`. */
export interface ConnectionRequest {
  readonly pagination: RelationPagination;
  readonly parentId: string;
}

/** The `Line` relations the API exposes, each as its own GraphQL type. */
export type LineRelationField = "author" | "text";

/** The `Line` relation resolvers expose: tokens, in index order. */
export type LineResolvedField = "tokens";

/** Cursors of one partitioned page, each naming a parent's row. */
export interface PartitionBounds {
  readonly after: null | PartitionedCursorPosition;
  readonly before: null | PartitionedCursorPosition;
}

/** One parent's counts: all children, those between cursors, and before. */
export interface PartitionCounts {
  readonly beforeCount: number;
  readonly throughCount: number;
  readonly totalCount: number;
  readonly windowCount: number;
}

/** Many parents' children, paged in a fixed statement count. */
export interface PartitionedConnectionQuery<Entity extends IdentifiedEntity> {
  /** The alias the column names below are written against, such as `token`. */
  readonly alias: string;
  /**
   * Builds a fresh query under `alias` joining every relation the connection
   * exposes, which the page's rows are then selected through.
   */
  readonly load: () => QueryBuilder<Entity>;
  /** The column naming each row's parent, such as `token.line_id`. */
  readonly parentKey: string;
  /** Reads the id of the parent a loaded row belongs to. */
  readonly parentOf: (entity: Entity) => string | undefined;
  /** The repository the rows are counted and windowed in. */
  readonly repository: Repository<Entity>;
  /** The column ordered by before the id tiebreaker, such as `token.index`. */
  readonly sortKey: string;
}

/** The row a cursor names in a partitioned connection, and its parent. */
export interface PartitionedCursorPosition extends CursorPosition {
  readonly parentId: string;
}

/** One parent's page, which `first` may run on past its count. */
export interface RelationPagination extends PaginationParameters {
  /** The sort key, such as a line index, a `first` page reaches. */
  readonly throughIndex?: null | number;
}

/** A text's previous and next sibling ids, null at either end. */
export interface SiblingNeighbors {
  readonly id: string;
  readonly nextId: null | string;
  readonly previousId: null | string;
}

/** The `Text` columns the API does not expose: its unstructured ingestion metadata. */
export type TextDatabaseOnlyField = "metadata";

/** The `Text` relations the API exposes, each as its own GraphQL type. */
export type TextRelationField = "author" | "parentText";

/** The `Text` relations resolvers serve: child texts and lines. */
export type TextResolvedField = "childTexts" | "lines";

/** A text's previous and next siblings, null at either end. */
export interface TextSiblings {
  readonly next: null | Text;
  readonly previous: null | Text;
}

/** The `Token` relations the API exposes, each as its own GraphQL type. */
export type TokenRelationField = "author" | "line" | "text" | "word";
