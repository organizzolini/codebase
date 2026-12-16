import { Injectable } from "@nestjs/common";

import {
  TAG_FIELD_PREFIX,
  TAG_OPERATORS,
} from "../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { EventFilterCombinator } from "../filtering/modules/filterable/event-filter-combinator.entities";

import { VIEWS } from "./views.constants";

import type { EventFilterRuleEntity } from "../filtering/modules/filterable/event-filter-rule.entities";
import type { EventFilterGroupEntity } from "../filtering/modules/filterable/event-filter.entities";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type {
  ResolveContext,
  ResolvedView,
  ViewGroup,
  ViewRule,
} from "./views.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Resolves the named views the calendar offers against the tags the data has.
 */
@Injectable()
export class ViewsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Resolves a group's rules and nested groups, dropping any with no matching tag.
   */
  private resolveGroup(
    group: ViewGroup,
    context: ResolveContext,
  ): GraphQLData<EventFilterGroupEntity> | null {
    const groups: GraphQLData<EventFilterGroupEntity>[] = [];
    const rules: GraphQLData<EventFilterRuleEntity>[] = [];
    let dropped = false;

    for (const node of group.rules) {
      const next =
        "combinator" in node
          ? this.resolveGroup(node, context)
          : this.resolveRule(node, context.facets);

      // Excluding a tag the data lacks excludes nothing, so it does not drop the view.
      const isMissingExclusion =
        !("combinator" in node) && node.operator === TAG_OPERATORS.isNoneOf;

      if (next === null) {
        dropped = dropped || !isMissingExclusion;
      } else if ("combinator" in next) {
        groups.push(next);
      } else {
        rules.push(next);
      }
    }

    // An "and" with a condition missing would keep more than it was written
    // to, so it is left out whole; an "or" simply offers what is there.
    if (
      groups.length + rules.length === 0 ||
      (dropped && group.combinator === EventFilterCombinator.AND)
    ) {
      return null;
    }

    return { combinator: group.combinator, groups, rules };
  }

  /**
   * Resolves a rule to the data's tags for its paths, or `null` when none match.
   */
  private resolveRule(
    rule: ViewRule,
    facets: readonly GraphQLData<EventFacetEntity>[],
  ): GraphQLData<EventFilterRuleEntity> | null {
    let facet: GraphQLData<EventFacetEntity> | undefined;

    // Loops rather than callbacks, which would add a frame beneath every
    // view's call stack.
    for (const candidate of facets) {
      if (candidate.name === rule.root) {
        facet = candidate;
        break;
      }
    }

    if (facet === undefined) {
      return null;
    }

    const tagIds: string[] = [];

    for (const value of facet.values) {
      if (rule.paths.includes(value.path)) {
        tagIds.push(value.id);
      }
    }

    if (tagIds.length === 0) {
      return null;
    }

    return {
      negated: false,
      operator: rule.operator,
      path: [`${TAG_FIELD_PREFIX}${facet.id}`],
      values: tagIds,
    };
  }

  // 🌎 Public Methods

  /**
   * Resolves views in menu order, dropping any whose tags the data lacks.
   */
  public resolve(
    facets: readonly GraphQLData<EventFacetEntity>[],
  ): ResolvedView[] {
    const resolved: ResolvedView[] = [];

    // A loop rather than a mapping callback keeps the call stacks shallow.
    for (const view of VIEWS) {
      const filter = this.resolveGroup(view.filter, { facets });

      if (filter !== null) {
        resolved.push({
          description: view.description,
          filter,
          id: view.id,
          name: view.name,
        });
      }
    }

    return resolved;
  }
}
