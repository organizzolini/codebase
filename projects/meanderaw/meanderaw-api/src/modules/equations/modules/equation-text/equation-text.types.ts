// 🏷️ Types

import type { EquationPartEntity } from "./equation-text.entities";
import type { GraphQLData } from "@codebase/interface";

/** A node of an equation's tree, as `EquationsService` reads it. */
export interface EquationRow {
  /** Whether the attribute it reads is a yes or no. */
  readonly attribute_is_flag: boolean | null;
  readonly attribute_name: null | string;
  readonly attribute_slug: null | string;
  /** The slug of the attribute it is the whole equation of. */
  readonly defines: null | string;
  readonly id: string;
  readonly operator: null | string;
  readonly parent_id: null | string;
  readonly value: null | number;
}

/** Each node's operands, in order, by its id; a root is under null. */
export type EquationOperands = ReadonlyMap<
  null | string,
  readonly EquationRow[]
>;

/** An operator between its operands. */
export interface EquationSymbol {
  /** How tightly it holds them, the loosest first. */
  readonly binding: number;
  readonly symbol: string;
}

/** A node as text. */
export interface WrittenNode {
  readonly binding: number;
  readonly parts: readonly GraphQLData<EquationPartEntity>[];
  /** What is between its operands, where anything is. */
  readonly symbol?: string;
}
