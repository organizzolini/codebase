import type { QueryInputValue } from "@codebase/interface";
import type { AttributeValueType } from "@codebase/interface/attributes";
import type { AttributeLevel } from "@codebase/meanderaw-db";
import type { AnalyticalStatement } from "@codebase/persistence";

// 🏷️ Types

/** The attributes a query names, those that exist, and every required one. */
export interface AttributeCatalog {
  readonly bySlug: ReadonlyMap<string, NamedAttribute>;
  /** Each number attribute's values by id, by the attribute's id. */
  readonly numbers: ReadonlyMap<string, ReadonlyMap<string, number>>;
  readonly required: readonly NamedAttribute[];
}

/** A node of a filter, as the input holds it. */
export type FilterTreeNode = NonNullable<QueryInputValue["filtering"]>["root"];

/** The columns of a meander of a page. */
export interface MeanderRow {
  readonly code: string;
  readonly columns: string;
  readonly id: string;
  readonly is_hardcoded: boolean;
  readonly lattice: string;
  readonly repeats: string;
  readonly rows: string;
  readonly symmetrical_codes: string;
}

/** A field or value that a query names or needs. */
export interface NamedAttribute {
  readonly id: string;
  readonly isFilterable: boolean;
  readonly isGroupable: boolean;
  readonly isRequired: boolean;
  readonly isSelectable: boolean;
  readonly isSortable: boolean;
  readonly level: AttributeLevel;
  readonly name: string;
  readonly note: null | string;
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
  readonly name: string;
  readonly note: null | string;
  readonly parent_id: null | string;
  readonly slug: string;
  readonly value: null | number;
  readonly value_type: AttributeValueType | null;
}

/** A row of a page, its `id` null when it holds nothing. */
export interface PageRow {
  readonly id: null | string;
  /** The place of the path answered. */
  readonly path: number;
  readonly total: number;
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
