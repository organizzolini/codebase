import type { TagPath } from "../../../tags/tags.types";
import type { EventFilterCombinator } from "./event-filter-combinator.entities";
import type { EventFilterRuleInputEntity } from "./event-filter-rule.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** A tag path that runs through a branch of its root. */
export type BranchedPath = TagPath & { branchId: string };

/** A filter group whose nested groups and rules arrays are already initialized. */
export interface NormalizedFilterGroup {
  combinator: EventFilterCombinator;
  groups: NormalizedFilterGroup[];
  rules: GraphQLData<EventFilterRuleInputEntity>[];
}

/**
 * For each tag root's id, the branch of each tag beneath it: the root's child it sits under by its shortest path.
 */
export type TagBranches = ReadonlyMap<string, ReadonlyMap<string, string>>;
