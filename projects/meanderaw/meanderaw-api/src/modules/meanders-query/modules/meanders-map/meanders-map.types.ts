import type {
  QuerySqlBinder,
  QuerySqlCondition,
  QuerySqlStorage,
} from "@codebase/persistence";

// 🏷️ Types

/** A condition answered from bits, and its SQL. */
export interface LinkedCondition extends NumberBit {
  readonly key: string;
  /** Whether the 0 of a meander holding none meets it. */
  readonly zero: string;
}

/** What one pass over the links reads. */
export interface MeandersPass {
  /** The pass's column of each thing read, per meander. */
  readonly aggregates: string[];
  /** Each wanted attribute row's columns. */
  readonly columns: string[];
  /** The attribute rows wanted. */
  readonly wanted: string[];
}

/** The passes a query needs, and where each attribute lands. */
export interface MeandersPasses {
  readonly flags: MeandersPass;
  readonly numbers: MeandersPass;
  readonly storages: Map<string, QuerySqlStorage>;
}

/** What a statement reads of the meanders' attributes. */
export interface MeandersRead {
  /** The filter's conditions, and each opened heading's. */
  readonly conditions: readonly QuerySqlCondition[];
  /** The fields a level or a sort reads the value of. */
  readonly read: readonly string[];
}

/** One thing a number's linked values can say of a meander. */
export interface NumberBit {
  /** The field's id. */
  readonly id: string;
  /** Over an `attributes` row of the field, as `"option"`. */
  readonly sql: string;
}

/** A condition on a number stored in links. */
export interface NumberCondition {
  readonly condition: QuerySqlCondition;
  /** The field's id. */
  readonly id: string;
}

/** The numbers compared, and what the query binds. */
export interface NumberConditions {
  readonly binder: QuerySqlBinder;
  readonly conditions: readonly QuerySqlCondition[];
  /** The term of each field whose value is read anyway. */
  readonly values: ReadonlyMap<string, string>;
}
