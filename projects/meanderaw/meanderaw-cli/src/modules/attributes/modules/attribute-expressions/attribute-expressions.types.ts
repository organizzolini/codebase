// 🏷️ Types

import type {
  AttributeKey,
  AttributeMetadata,
  AttributeValue,
} from "../../attributes.types";

/** A tree, or the shorthand for a leaf. */
export type AttributeOperand = AttributeReference | ExpressionTree | number;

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

/** What a tree can read: an attribute, or the rows, which have no key. */
export type AttributeReference = "rows" | AttributeKey;

/** An attribute combined from others: its catalog entry and its tree. */
export interface CombinedAttribute {
  readonly expression: ExpressionTree;
  readonly metadata: AttributeMetadata;
}

/** What one evaluation reads from, and what it has worked out. */
export interface EvaluationScope {
  readonly definitions: ReadonlyMap<string, CombinedAttribute>;
  readonly known: Map<string, number>;
  /** The attributes whose trees are being worked out, to catch a cycle. */
  readonly reading: Set<string>;
  readonly values: Readonly<Partial<Record<string, AttributeValue>>>;
}

/**
 * A node of the tree that defines a combined attribute, as `attribute_expressions` stores one: an attribute, a number, or an operator over its children in order.
 */
export type ExpressionTree =
  | {
      /** The attribute read. */
      readonly attribute: AttributeReference;
      readonly kind: "attribute";
    }
  | {
      /** The operands, in order. */
      readonly children: readonly ExpressionTree[];
      readonly kind: "operator";
      readonly operator: AttributeOperator;
    }
  | { readonly kind: "number"; readonly value: number };
