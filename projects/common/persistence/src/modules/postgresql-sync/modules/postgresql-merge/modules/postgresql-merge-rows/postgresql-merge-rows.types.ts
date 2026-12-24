// 🏷️ Types

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresMergeLink,
  PostgresMergeQueries,
  PostgresMergeTable,
} from "../../postgresql-merge.types";

/** A page of source rows as JSON text. */
export interface PostgresMergePage {
  /** The rows, as a JSON array. */
  readonly page: string;

  /** Runs a statement on the target. */
  readonly query: PostgresQuery;

  readonly statements: PostgresMergeStatements;
  readonly table: string;
}

/** A cursor to page through on the source. */
export interface PostgresMergePages {
  readonly cursor: string;
  readonly declare: string;
  readonly pageRows: number;
  readonly query: PostgresQuery;
}

/** The statements one table is merged with. */
export interface PostgresMergeStatements {
  /** Finds new rows colliding on a target primary key. */
  readonly collision: string | undefined;

  /** Opens the source cursor over the table. */
  readonly declare: string;

  /** Opens the source cursor over the deferred links. */
  readonly declareDeferred: string;

  /** One per deferred link: writes it, in the target. */
  readonly deferredWrites: readonly string[];

  /** Records a page in the table's id map, when another table points at it. */
  readonly fill: string | undefined;

  /** One per translated link: finds values no parent row answers. */
  readonly unresolved: readonly {
    readonly link: PostgresMergeLink;
    readonly sql: string;
  }[];

  /** Inserts or updates a page of rows, in the target. */
  readonly upsert: string;
}

/** One table's rows to merge, and both sessions. */
export interface PostgresMergeTableWork {
  /** Move the table's sequences past its rows once they are merged. */
  readonly advance?: boolean;

  /** The source cursor's name, unique within the transaction. */
  readonly cursor: string;

  readonly details: PostgresMergeTable;

  /** Rows fetched and upserted at a time. */
  readonly pageRows: number;

  readonly queries: PostgresMergeQueries;
}
