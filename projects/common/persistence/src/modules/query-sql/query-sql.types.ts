// 🏷️ Types

import type { AnalyticalSort } from "../postgresql/postgresql.types";
import type { QuerySqlBinder } from "./query-sql.entities";

/** One condition of a filter: an attribute, an operator and its values. */
export interface QuerySqlCondition {
  /** The attribute's slug. */
  readonly field: string;

  /** How the values are compared. */
  readonly operator: QuerySqlOperator;

  /** The reader's values. */
  readonly values: readonly string[];
}

/** One heading of an opened path. */
export interface QuerySqlHeading {
  /** The level's attribute. */
  readonly field: string;

  /** The heading's slug. */
  readonly value: string;
}

/** Where a project's records and their attributes are stored. */
export interface QuerySqlMap {
  /** The records' `from` clause, and the term of one record's id. */
  readonly items: { readonly from: string; readonly id: string };

  /** An attribute's storage, or undefined for an unknown slug. */
  readonly read: (slug: string) => QuerySqlStorage | undefined;

  /** Terms over a record, unique together, breaking sorting's ties. */
  readonly ties: AnalyticalSort;
}

/** One filter tree node, setting exactly one of its parts. */
export interface QuerySqlNode {
  /** Parts that all match. */
  readonly and?: null | readonly QuerySqlNode[] | undefined;

  /** One condition. */
  readonly condition?: null | QuerySqlCondition | undefined;

  /** A part that does not match. */
  readonly not?: null | QuerySqlNode | undefined;

  /** Parts of which any matches. */
  readonly or?: null | readonly QuerySqlNode[] | undefined;
}

/** How a condition compares, as the API's `ConditionOperator` spells it. */
export type QuerySqlOperator =
  | "all-of"
  | "any"
  | "at-least"
  | "at-most"
  | "between"
  | "contains"
  | "greater-than"
  | "is"
  | "less-than"
  | "matches"
  | "means"
  | "similar-to"
  | "starts-with";

/** How one attribute is stored. */
export type QuerySqlStorage =
  | {
      /** A boolean term for a value; throws for an unknown slug. */
      readonly columnOf: (slug: string) => string;
      readonly kind: "flags";
      /** The term for `other`, when it is not holding none of `values`. */
      readonly other?: string;
      /** The values' slugs, in menu order. */
      readonly values: readonly string[];
    }
  | {
      /** A value's ids, its own and implying ones; throws for unknown. */
      readonly idsOf: (slug: string) => readonly string[];
      /** The link table's column of the record's id. */
      readonly item: string;
      readonly kind: "link";
      /** The link table. */
      readonly table: string;
      /** The type of `value`. */
      readonly type: QuerySqlType;
      /** The link table's column of the value's id. */
      readonly value: string;
      /** The values' slugs, in menu order. */
      readonly values: readonly string[];
    }
  | {
      /** The project's own condition. */
      readonly filter: (
        condition: QuerySqlCondition,
        binder: QuerySqlBinder,
      ) => Promise<string>;
      /** The term records are grouped by. */
      readonly headings?: (binder: QuerySqlBinder) => string;
      readonly kind: "custom";
      /** The term records are sorted by. */
      readonly sortKey?: (binder: QuerySqlBinder) => string;
    }
  | {
      readonly kind: "column";
      /** The column's term over a record. */
      readonly sql: string;
      readonly type: QuerySqlType;
    };

/** The SQL types a value is bound as. */
export type QuerySqlType =
  | "bigint"
  | "boolean"
  | "date"
  | "double precision"
  | "text"
  | "timestamptz"
  | "uuid";
