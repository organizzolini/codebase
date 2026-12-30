import type { QueryRequest } from "../../../../../queries/queries.types";
import type { GraphQLData } from "@codebase/interface";
import type { Attribute } from "@codebase/interface/attributes";
import type {
  AnalyticalStatement,
  QuerySqlBinder,
  QuerySqlMap,
  QuerySqlNode,
} from "@codebase/persistence";

// 🏷️ Types

/** Writes a statement over the library's map, binding its values. */
export type LibraryCompiler = (
  map: QuerySqlMap,
  binder: QuerySqlBinder,
) => Promise<AnalyticalStatement>;

/** A checked library query, ready to compile. */
export interface LibraryRequest extends Omit<QueryRequest, "filtering"> {
  /** Every root, attribute and value the query was checked against. */
  readonly attributes: readonly GraphQLData<Attribute>[];
  /** What the texts must match, undefined for nothing. */
  readonly filter: QuerySqlNode | undefined;
  /** The attributes to answer. */
  readonly selection: ReadonlySet<string>;
}
