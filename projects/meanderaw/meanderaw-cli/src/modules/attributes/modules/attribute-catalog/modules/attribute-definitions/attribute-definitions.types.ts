import type { AttributeExpression } from "../../../attribute-expressions/attribute-expressions.types";

// 🏷️ Types

/** One attribute as its metadata describes it, before it has an id. */
export interface AttributeDefinition extends AttributeFlags {
  /** The tree that combines it from others; none for a measured one. */
  readonly expression: AttributeExpression | null;
  /** The attribute key or `rows` or `columns`; null for a field over flags, and for a number's value. */
  readonly key: null | string;
  readonly kind: AttributeKind;
  readonly link: null | string;
  readonly name: string;
  readonly note: null | string;
  /** The field it is a value of; null for a field. */
  readonly parentSlug: null | string;
  /** Its place among the fields; zero for a value. */
  readonly rank: number;
  readonly section: null | string;
  readonly slug: string;
  readonly value: null | number;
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

/** A `field` over flags, a `number` field with values, or a value of either: `flag` or `value`. */
export type AttributeKind = "field" | "flag" | "number" | "value";
