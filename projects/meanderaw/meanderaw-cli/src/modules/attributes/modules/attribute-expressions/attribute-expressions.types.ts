// 🏷️ Types

import type {
  AttributeKey,
  AttributeMetadata,
  AttributeValue,
} from "../../attributes.types";

/**
 * A node of the tree that defines a combined attribute, as `attribute_expressions` stores one: an attribute, a number, or an operator over its children in order.
 */
export type AttributeExpression =
  | {
      /** The attribute read; `columns` is the repeating unit's width. */
      readonly attribute: AttributeReference;
      readonly kind: "attribute";
    }
  | {
      /** The operands, in order. */
      readonly children: readonly AttributeExpression[];
      readonly kind: "operator";
      readonly operator: AttributeOperator;
    }
  | { readonly kind: "number"; readonly value: number };

/** A tree, or the shorthand for a leaf. */
export type AttributeOperand =
  | AttributeExpression
  | AttributeReference
  | number;

/** What an operator node does; a yes-or-no value is one or zero. */
export type AttributeOperator =
  | "add"
  | "and"
  | "atLeast"
  | "atMost"
  | "divide"
  | "equal"
  | "multiply"
  | "not"
  | "subtract";

/** What a tree can read: an attribute, or the repeating unit's size. */
export type AttributeReference = "columns" | "rows" | AttributeKey;

/** An attribute combined from others: its catalog entry and its tree. */
export interface CombinedAttribute {
  readonly expression: AttributeExpression;
  readonly metadata: AttributeMetadata;
}

/** What one evaluation reads from, and what it has worked out. */
export interface EvaluationScope {
  readonly definitions: ReadonlyMap<string, CombinedAttribute>;
  readonly known: Map<string, number>;
  readonly values: Readonly<Partial<Record<string, AttributeValue>>>;
}
