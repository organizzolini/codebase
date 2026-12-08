import type { GraphQLData } from "../../caelundas-api.types";
import type { TAG_OPERATORS } from "../filtering/modules/predicates/event-filter-fields.constants";
import type { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";
import type { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";

// 🏷️ Types

/**
 * What a group is resolved against.
 */
export interface ResolveContext {
  facets: readonly GraphQLData<EventFacetEntity>[];
}

/**
 * A view with its names resolved to the tags of one database.
 */
export interface ResolvedView {
  description: string;
  filter: GraphQLData<EventFilterGroupEntity>;
  id: string;
  name: string;
}

/** A named query, written by tag names, not ids. */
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

/** Events tagged with a listed tag path; is_none_of negates. */
export interface ViewRule {
  operator: typeof TAG_OPERATORS.isAnyOf | typeof TAG_OPERATORS.isNoneOf;
  paths: readonly string[];
  root: string;
}
