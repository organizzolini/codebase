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

/** One level of headings to compile. */
export interface QuerySqlLevelQuery {
  /** The level's attribute. */
  readonly field: string;

  /** What the records must match. */
  readonly filter?: null | QuerySqlNode | undefined;

  /** The headings listed, in this order; every one when empty. */
  readonly headings?: readonly string[] | undefined;

  /** What is measured per heading. */
  readonly metrics?: readonly QuerySqlMetric[] | undefined;

  /** Orders by count first. */
  readonly order?: "ascending" | "descending" | undefined;

  /** The headings' page. */
  readonly page: { readonly limit: number; readonly offset: number };

  /** The headings already opened. */
  readonly path?: readonly QuerySqlHeading[] | undefined;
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

/** One aggregate of a heading's records, a metric's part. */
export interface QuerySqlMeasure {
  /** How records' values are combined. */
  readonly aggregate: "max" | "min" | "sum";

  /** The name the metric's formula reads. */
  readonly name: string;

  /** The term over a record. */
  readonly sql: string;
}

/** A number computed per heading, all of it from constants. */
export interface QuerySqlMetric {
  /** What the formula reads. */
  readonly measures: readonly QuerySqlMeasure[];

  /** The result column. */
  readonly slug: string;

  /** A formula over the measures' quoted names and `"count"`. */
  readonly sql: string;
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
      /** A value's boolean term over `alias."column"`s; throws for unknown slugs. */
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
