import type { AttributeLevel } from "../../../attributes/attributes.types";
import type { QueryInputValue } from "@codebase/interface";
import type { AttributeValueType } from "@codebase/interface/attributes";
import type { AnalyticalStatement } from "@codebase/persistence";

// 🏷️ Types

/** The attributes a query names, those that exist, and every required one. */
export interface AttributeCatalog {
  readonly bySlug: ReadonlyMap<string, NamedAttribute>;
  readonly required: readonly NamedAttribute[];
}

/** A node of a filter, as the input holds it. */
export type FilterTreeNode = NonNullable<QueryInputValue["filtering"]>["root"];

/** A field or value that a query names or needs. */
export interface NamedAttribute {
  readonly id: string;
  readonly isFilterable: boolean;
  readonly isGroupable: boolean;
  readonly isRequired: boolean;
  readonly isSelectable: boolean;
  readonly isSortable: boolean;
  readonly level: AttributeLevel;
  /** The id of the row above it, if any. */
  readonly parentId: null | string;
  readonly slug: string;
  /** An attribute's kind of values; null for a root or a value. */
  readonly valueType: AttributeValueType | null;
}

/** A row of the lookup statement. */
export interface NamedAttributeRow {
  readonly id: string;
  readonly is_filter_required: boolean;
  readonly is_filterable: boolean;
  readonly is_groupable: boolean;
  readonly is_selectable: boolean;
  readonly is_sortable: boolean;
  readonly level: AttributeLevel;
  readonly parent_id: null | string;
  readonly slug: string;
  readonly value_type: AttributeValueType | null;
}

/** A value of a selected attribute that a meander holds. */
export interface SelectionRow {
  readonly id: string;
  readonly meander_id: string;
  readonly parent_id: null | string;
  readonly slug: string;
  readonly value: null | number;
}

/** One statement, the order it ends in, and what its placeholders bind. */
export interface SqlStatement extends Pick<
  AnalyticalStatement,
  "sort" | "sql"
> {
  readonly parameters: unknown[];
}
