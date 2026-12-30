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

/** What headings stand for. Its SQL comes from constants, never a reader. */
export interface QuerySqlEntity {
  /** The entities' `from` clause, one row or equal rows for each. */
  readonly from: string;

  /** The term over an entity matching a heading's slug. */
  readonly key: string;

  /** A property's storage over an entity, or undefined for an unknown slug. */
  readonly read: (slug: string) => QuerySqlStorage | undefined;

  /** Its terms as filters write them: two a period, none when unknown. */
  readonly termsOf: (slug: string) => readonly string[];
}

/** One facet of headings to compile. */
export interface QuerySqlGroupingQuery {
  /** The facet's attribute. */
  readonly field: string;

  /** What the records must match. */
  readonly filter?: null | QuerySqlNode | undefined;

  /** What is measured per heading. */
  readonly metrics?: readonly QuerySqlMetric[] | undefined;

  /** The headings' page. */
  readonly page: { readonly limit: number; readonly offset: number };

  /** The headings opened on the way to each page, one page a path; one path of none by default. */
  readonly paths?: readonly (readonly QuerySqlHeading[])[] | undefined;

  /** The slugs of the properties read for each heading. */
  readonly properties?: readonly string[] | undefined;

  /** By the field, `count`, a metric or a property, in turn. */
  readonly sorting?: readonly QuerySqlSorting[] | undefined;
}

/** One heading of an opened path. */
export interface QuerySqlHeading {
  /** The facet's attribute. */
  readonly field: string;

  /** The heading's slug. */
  readonly value: string;
}

/** How a record's headings under an attribute are found, slugs as SQL. */
export type QuerySqlHeadings =
  | {
      /** Each flag over a record and its slug, one or more. */
      readonly flags: readonly (readonly [string, string])[];
      readonly kind: "flags";
    }
  | {
      /** The bound ids of `rows`, one or more. */
      readonly ids: readonly string[];
      readonly kind: "link";
      /** Each id, slug and rank, as a row of `values`. */
      readonly rows: readonly string[];
      readonly table: QuerySqlLinkTable;
    }
  | {
      readonly kind: "key";
      /** The one heading's slug over a record, null for none. */
      readonly slug: string;
    };

/** One column of a pass over a link table. */
export interface QuerySqlLinksColumn {
  /** How a record's cells are combined. */
  readonly aggregate: "bit_or" | "min";

  /** Each id's cell, null for the others. */
  readonly cells: ReadonlyMap<string, bigint | number>;

  /** Its quoted name. */
  readonly name: string;

  /** The cells' type. */
  readonly type: "bigint" | "double precision";
}

/** A table linking records to the values they hold. */
export interface QuerySqlLinkTable {
  /** Its column of the record's id. */
  readonly item: string;

  /** Its name as SQL, holding a record's id of a value once. */
  readonly table: string;

  /** The type of `value`. */
  readonly type: QuerySqlType;

  /** Its column of the value's id. */
  readonly value: string;
}

/** Where a project's records and their attributes are stored. */
export interface QuerySqlMap {
  /** What an attribute's headings stand for, or undefined for nothing. */
  readonly entityOf?: (attribute: string) => QuerySqlEntity | undefined;

  /** The records' `from` clause, and the term of one record's id. */
  readonly items: { readonly from: string; readonly id: string };

  /** A project's own paging, when an offset over every record is slow. */
  readonly paging?: (request: QuerySqlPagingRequest) => QuerySqlPaging;

  /** An attribute's storage, or undefined for an unknown slug. */
  readonly read: (slug: string) => QuerySqlStorage | undefined;

  /** Terms over a record, unique together, breaking sorting's ties. */
  readonly ties: AnalyticalSort;
}

/** One aggregate of a heading's records, a metric's part. */
export interface QuerySqlMeasure {
  /** How records' values are combined; `flags` refuse a distinct count. */
  readonly aggregate: "count-distinct" | "max" | "min" | "sum";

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

  /** Over quoted measures and `"count"`: `nullif` divisors, divide doubles. */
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

/** One page of records to compile. */
export interface QuerySqlPaginationQuery {
  /** Terms over a record, by column name, built after the filter. */
  readonly columns?:
    | Readonly<Record<string, (binder: QuerySqlBinder) => string>>
    | undefined;

  /** What the records must match. */
  readonly filter?: null | QuerySqlNode | undefined;

  /** The records' page. */
  readonly page: { readonly limit: number; readonly offset: number };

  /** The headings opened on the way to each page, one page a path; one path of none by default. */
  readonly paths?: readonly (readonly QuerySqlHeading[])[] | undefined;

  /** The slugs of the properties read for each record. */
  readonly properties?: readonly string[] | undefined;

  /** What orders the records, the first facet first. */
  readonly sorting?: readonly QuerySqlSorting[] | undefined;
}

/** How the kept records are paged. */
export interface QuerySqlPaging {
  /** Common table expressions defining `"pagination"`: `id` and `position`. */
  readonly clauses: readonly string[];

  /** A term giving the kept records' number. */
  readonly total: string;
}

/** What paging the kept records takes. */
export interface QuerySqlPagingRequest {
  readonly binder: QuerySqlBinder;

  /** The sort keys, ties last, records with no value last in each. */
  readonly keys: readonly QuerySqlSortKey[];

  readonly limit: number;
  readonly offset: number;

  /** The expression holding each kept record's `id` and keys. */
  readonly source: string;
}

/** One facet of a sorting. */
export interface QuerySqlSorting {
  /** The attribute's slug. */
  readonly field: string;

  /** Which way it goes. */
  readonly order: "ascending" | "descending";
}

/** One column the records are ordered by. */
export interface QuerySqlSortKey {
  readonly direction: "asc" | "desc";

  /** The sorted attribute's slug, undefined for a tie. */
  readonly field: string | undefined;

  /** The column's quoted name. */
  readonly name: string;
}

/** One term the records are ordered by, before it is a column. */
export interface QuerySqlSortTerm extends Omit<QuerySqlSortKey, "name"> {
  /** What is ordered by, as SQL. */
  readonly term: string;
}

/** How one attribute is stored. */
export type QuerySqlStorage =
  | {
      /** A boolean over `alias."column"`s, no such literal; throws unknown. */
      readonly columnOf: (slug: string) => string;
      readonly kind: "flags";
      /** The values' slugs, in menu order. */
      readonly values: readonly string[];
    }
  | {
      /** A value's ids, its own and implying ones; throws for unknown. */
      readonly idsOf: (slug: string) => readonly string[];
      readonly kind: "link";
      /** The numbers its values stand for, by slug, when they are compared. */
      readonly numbers?: ReadonlyMap<string, number>;
      readonly table: QuerySqlLinkTable;
      /** The values' slugs, in menu order. */
      readonly values: readonly string[];
    }
  | {
      /** The number of a record holding none of the values. */
      readonly absent: number;
      readonly kind: "number";
      /** Each value's number, by its id; a record holds one value at most. */
      readonly numbers: ReadonlyMap<string, number>;
      /** A grouped key's slug; its text when absent. */
      readonly slug?: (key: string) => string;
      readonly table: QuerySqlLinkTable;
    }
  | {
      /** The project's own condition. */
      readonly filter: (
        condition: QuerySqlCondition,
        binder: QuerySqlBinder,
      ) => Promise<string>;
      /** The term records group by; custom text collates `"C"`. */
      readonly headings?: (binder: QuerySqlBinder) => string;
      readonly kind: "custom";
      /** A grouped key's slug; its text when absent. */
      readonly slug?: (key: string) => string;
      /** The term records sort by; custom text collates `"C"`. */
      readonly sortKey?: (binder: QuerySqlBinder) => string;
    }
  | {
      readonly kind: "column";
      /** The column's term over a record. */
      readonly sql: string;
      readonly type: QuerySqlType;
    }
  | {
      readonly kind: "property";
      /** The attribute whose entity stores it, under the same slug. */
      readonly of: string;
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
