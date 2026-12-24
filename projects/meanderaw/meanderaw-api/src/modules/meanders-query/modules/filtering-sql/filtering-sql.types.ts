import type { NamedAttribute } from "../query-lookup/query-lookup.types";

// 🏷️ Types

/** What compiling a filter binds. */
export interface Bindings {
  readonly parameters: unknown[];
  /** The placeholder of each id already bound. */
  readonly placeholders: Map<string, string>;
}

/** A node whose meanders all hold one of its picks. */
export type FilterLinks = Extract<FilterPlan, { kind: "links" }>;

/** What one pass over the links tests. */
export interface FilterPass {
  /** Links every meander kept holds, when an attribute is required. */
  readonly driver: FilterLinks | undefined;
  /** The sets tested, by their ids; a set's place is its bit. */
  readonly sets: Map<string, FilterLinks>;
  /** Conditions over a meander's bits, all of which must hold. */
  readonly terms: readonly string[];
}

/** A checked filter node; `links` holds any of its picks. */
export type FilterPlan =
  | { readonly child: FilterPlan; readonly kind: "not" }
  | {
      readonly children: readonly FilterPlan[];
      readonly kind: "and" | "or";
    }
  | {
      readonly field: NamedAttribute;
      readonly kind: "links";
      /** Values, or the field itself for any of its values. */
      readonly picks: readonly NamedAttribute[];
    };
