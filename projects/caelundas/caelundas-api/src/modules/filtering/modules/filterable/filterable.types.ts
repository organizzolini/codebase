import type { TagPath } from "../../../tags/tags.types";
import type { EventFilterCombinator } from "./event-filter-combinator.entities";
import type { FilterOperator } from "./event-filter-rule.entities";

// 🏷️ Types

/** A tag path that runs through a branch of its root. */
export type BranchedPath = TagPath & { branchId: string };

/** Conditions and nested groups joined under one combinator. */
export interface EventFilterGroupInput {
  combinator: EventFilterCombinator;
  groups?: EventFilterGroupInput[] | null;
  rules?: EventFilterRuleInput[] | null;
}

/** One condition of a filter before parsing. */
export interface EventFilterRuleInput {
  filterOperator: FilterOperator;
  negated?: boolean | null;
  path: string[];
  values?: null | string[];
}

/** Filter group whose groups and rules lists are normalized arrays. */
export interface NormalizedFilterGroup {
  combinator: EventFilterCombinator;
  groups: NormalizedFilterGroup[];
  rules: EventFilterRuleInput[];
}

/**
 * For each tag root's id, the branch of each tag beneath it: the root's child it sits under by its shortest path.
 */
export type TagBranches = ReadonlyMap<string, ReadonlyMap<string, string>>;
