import type { TAG_OPERATORS } from "../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import type { EventFilterCombinator } from "../filtering/modules/filterable/event-filter-combinator.entities";
import type { EventFilterGroupEntity } from "../filtering/modules/filterable/event-filter.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/**
 * A view with its filter built for GraphQL.
 */
export interface ResolvedView {
  description: string;
  filter: GraphQLData<EventFilterGroupEntity>;
  id: string;
  name: string;
}

/** A named query written in tag keys. */
export interface View {
  description: string;
  filter: ViewGroup;
  id: string;
  name: string;
}

/**
 * Conditions joined under one combinator, nested groups included.
 */
export interface ViewGroup {
  combinator: EventFilterCombinator;
  rules: readonly (ViewGroup | ViewRule)[];
}

/** Events tagged with a listed tag key; is_none_of negates. */
export interface ViewRule {
  operator: typeof TAG_OPERATORS.isAnyOf | typeof TAG_OPERATORS.isNoneOf;
  root: string;
  tags: readonly string[];
}
