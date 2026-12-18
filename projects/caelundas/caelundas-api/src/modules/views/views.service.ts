import { Injectable } from "@nestjs/common";

import { TAG_FIELD_PREFIX } from "../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";

import { VIEWS } from "./views.constants";

import type { EventFilterRuleEntity } from "../filtering/modules/filterable/event-filter-rule.entities";
import type { EventFilterGroupEntity } from "../filtering/modules/filterable/event-filter.entities";
import type { ResolvedView, ViewGroup, ViewRule } from "./views.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Builds the named views the calendar offers from their tag keys.
 */
@Injectable()
export class ViewsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds a GraphQL filter group from a view group's rules and nested groups.
   */
  private buildGroup(group: ViewGroup): GraphQLData<EventFilterGroupEntity> {
    const groups: GraphQLData<EventFilterGroupEntity>[] = [];
    const rules: GraphQLData<EventFilterRuleEntity>[] = [];

    for (const node of group.rules) {
      if ("combinator" in node) {
        groups.push(this.buildGroup(node));
      } else {
        rules.push(this.buildRule(node));
      }
    }

    return { combinator: group.combinator, groups, rules };
  }

  /**
   * Builds a GraphQL filter rule from a view rule's root and tag keys.
   */
  private buildRule(rule: ViewRule): GraphQLData<EventFilterRuleEntity> {
    return {
      negated: false,
      operator: rule.operator,
      path: [`${TAG_FIELD_PREFIX}${rule.root}`],
      values: [...rule.tags],
    };
  }

  // 🌎 Public Methods

  /**
   * Builds every view in menu order from its tag keys.
   */
  public listViews(): ResolvedView[] {
    const resolved: ResolvedView[] = [];

    // A loop rather than a mapping callback keeps the call stacks shallow.
    for (const view of VIEWS) {
      resolved.push({
        description: view.description,
        filter: this.buildGroup(view.filter),
        id: view.id,
        name: view.name,
      });
    }

    return resolved;
  }
}
