import type { ExpressionTree } from "../../../attribute-expressions/attribute-expressions.types";

// 🏷️ Types

/** One attribute as its metadata describes it, before it has an id. */
export interface AttributeDefinition extends AttributeFlags {
  /** The number a required filter on it starts at. */
  readonly defaultValue: null | number;
  /** The tree that combines it from others; none for a measured one. */
  readonly expression: ExpressionTree | null;
  /** The attribute key or `rows` or `columns`; null for a root, a field over flags, and a number's value. */
  readonly key: null | string;
  readonly level: AttributeLevel;
  readonly link: null | string;
  readonly name: string;
  readonly note: null | string;
  /** The field it is a value of, or the root it is under; null for a root. */
  readonly parentSlug: null | string;
  /** A root's place, or a field's place under its root; zero for a value. */
  readonly rank: number;
  readonly section: null | string;
  readonly slug: string;
  readonly value: null | number;
  /** An attribute's kind of values; only a number's are added as they are found. */
  readonly valueType: "category" | "number" | null;
}

/** How a query may use an attribute. */
export interface AttributeFlags {
  readonly isFilterable: boolean;
  readonly isFilterRequired: boolean;
  readonly isGroupable: boolean;
  readonly isGroupDefault: boolean;
  readonly isSelectable: boolean;
  readonly isSelectedDefault: boolean;
  readonly isSortable: boolean;
  readonly isSortedDefault: boolean;
}

/** Where a row sits: above the attributes, among them, or below. */
export type AttributeLevel = "attribute" | "root" | "value";

/** A heading over attributes, itself a row. */
export interface AttributeRoot {
  /** Its attributes' slugs, in order. */
  readonly attributes: readonly string[];
  readonly name: string;
  readonly note: string;
  readonly slug: string;
}
