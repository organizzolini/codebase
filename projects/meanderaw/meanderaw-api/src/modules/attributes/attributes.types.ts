import type { AttributeValueType } from "@codebase/interface/attributes";

// 🏷️ Types

/** Where a row sits: above the attributes, among them, or below. */
export type AttributeLevel = "attribute" | "root" | "value";

/** A row of `ATTRIBUTES_SQL`; a `bigint` count comes back as a string. */
export interface AttributeRow {
  /** Null when no meander holds it. */
  readonly count: null | string;
  readonly icon: null | string;
  readonly is_filter_required: boolean;
  readonly is_filterable: boolean;
  readonly is_group_default: boolean;
  readonly is_groupable: boolean;
  readonly is_selectable: boolean;
  readonly is_selected_default: boolean;
  readonly is_sortable: boolean;
  readonly is_sorted_default: boolean;
  readonly level: AttributeLevel;
  readonly link: null | string;
  readonly name: string;
  readonly note: null | string;
  /** A field's values that stand for a number; null for a value. */
  readonly numbers: null | string;
  /** A field's values; null for a value or a field with none. */
  readonly options: null | string;
  /** Null for a row with no parent. */
  readonly parent_slug: null | string;
  /** Its place under its parent, or among the roots. */
  readonly rank: number;
  readonly section: null | string;
  readonly slug: string;
  readonly value: null | number;
  /** An attribute's kind of values; null for a root or a value. */
  readonly value_type: AttributeValueType | null;
}
