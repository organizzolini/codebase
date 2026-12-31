import type { ConditionOperator, GraphQLData } from "@codebase/interface";
import type {
  Attribute,
  AttributeValueType,
} from "@codebase/interface/attributes";

// 🏷️ Types

/** One attribute, before it is served; a filter may name them all. */
export interface LibraryAttributeDefinition
  extends
    Partial<
      Pick<
        GraphQLData<Attribute>,
        | "isGroupingDefault"
        | "isSelectingDefault"
        | "isSortingDefault"
        | "properties"
      >
    >,
    Pick<Attribute, "name" | "note" | "slug"> {
  /** How a filter may compare it, unless as its kind of values. */
  operators?: readonly ConditionOperator[];
  /** The slug of the root it is listed under. */
  root: string;
  /** What else a query may do with it. */
  uses: readonly ("group" | "select" | "sort")[];
  valueType: LibraryValueType;
}

/** A row of `LIBRARY_VALUES_SQL`: a value some text carries. */
export interface LibraryValueRow {
  /** The slug of the attribute it is a value of. */
  readonly attribute: string;
  readonly name: string;
  /** A work's author; null for any other value. */
  readonly note: null | string;
  readonly slug: string;
}

/** The kinds of values the library's attributes hold. */
export type LibraryValueType = Extract<
  AttributeValueType,
  "category" | "number" | "text"
>;
