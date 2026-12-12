import { BadRequestException, Injectable } from "@nestjs/common";

import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../tags/tags.service";
import {
  TAG_FIELD_PREFIX,
  TAG_OPERATORS,
} from "../predicates/event-filter-fields.constants";
import { EventFilterCombinator } from "../rules/event-filter-combinator.entities";

import type { Facet, FacetRow, TagIndex } from "../../../tags/tags.types";
import type { EventFilterRuleInputEntity } from "../rules/event-filter-rule.entities";
import type { EventFilterGroupInputEntity } from "../rules/event-filter.entities";
import type { BranchedPath, TagBranches } from "./filterable.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the isFilterable flag: it drops, silently, the tags the Filter menu leaves out, and offers the rest as filter facets. It also splits an any-of rule on a tag field by branch.
 */
@Injectable()
export class FilterableService {
  // 🏗 Dependency Injection

  constructor(
    private readonly naturalOrder: NaturalOrderService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The filter without the tags a menu leaves out: a rule left with none of its values is dropped, silently.
   */
  private dropBlocked(
    filter: GraphQLData<EventFilterGroupInputEntity>,
    blocked: ReadonlySet<string>,
  ): GraphQLData<EventFilterGroupInputEntity> {
    const rules: GraphQLData<EventFilterRuleInputEntity>[] = [];
    const groups: GraphQLData<EventFilterGroupInputEntity>[] = [];

    // Loops rather than callbacks keep the call stacks shallow.
    for (const rule of filter.rules ?? []) {
      const kept = this.keepRule(rule, blocked);

      if (kept !== undefined) {
        rules.push(kept);
      }
    }

    for (const group of filter.groups ?? []) {
      groups.push(this.dropBlocked(group, blocked));
    }

    return { combinator: filter.combinator, groups, rules };
  }

  /**
   * Each tag's branch under each root: the root's child on its shortest path, the lowest rank first when paths tie.
   */
  private findBranches(index: TagIndex): TagBranches {
    const branches = new Map<string, Map<string, string>>();

    for (const [tagId, paths] of index.paths) {
      const placed = paths
        .filter((path): path is BranchedPath => path.branchId !== null)
        .toSorted((left, right) => left.depth - right.depth);
      const [shortest] = placed;

      if (shortest === undefined) {
        continue;
      }

      let best = shortest;

      for (const path of placed) {
        if (
          path.depth === shortest.depth &&
          this.naturalOrder.compareText(path.rankPath, best.rankPath) < 0
        ) {
          best = path;
        }
      }

      const branchOf =
        branches.get(shortest.rootId) ?? new Map<string, string>();

      branchOf.set(tagId, best.branchId);
      branches.set(shortest.rootId, branchOf);
    }

    return branches;
  }

  /**
   * The branch each of a rule's tags belongs to, as groups of values in order; the tags no branch is known for join the first group, where they match nothing more.
   */
  private groupByBranch(
    values: readonly string[],
    branchOf: ReadonlyMap<string, string> | undefined,
  ): string[][] {
    const groups = new Map<string, string[]>();
    const unknown: string[] = [];

    for (const value of values) {
      const branch = branchOf?.get(value);

      if (branch === undefined) {
        unknown.push(value);
      } else {
        const group = groups.get(branch) ?? [];

        group.push(value);
        groups.set(branch, group);
      }
    }

    const grouped = [...groups.values()];

    if (grouped.length > 0) {
      grouped[0]?.push(...unknown);
    }

    return grouped;
  }

  /**
   * Whether a filter holds a rule the branches could split.
   */
  private hasBranchRule(
    filter: GraphQLData<EventFilterGroupInputEntity>,
  ): boolean {
    return (
      (filter.rules ?? []).some((rule) => this.isBranchRule(rule)) ||
      (filter.groups ?? []).some((group) => this.hasBranchRule(group))
    );
  }

  /**
   * Whether a rule picks any of several tags of one tag field, which is the only kind the branches split.
   */
  private isBranchRule(
    rule: GraphQLData<EventFilterRuleInputEntity>,
  ): rule is GraphQLData<EventFilterRuleInputEntity> & { values: string[] } {
    return (
      rule.operator === TAG_OPERATORS.isAnyOf &&
      rule.negated !== true &&
      rule.path.join(".").startsWith(TAG_FIELD_PREFIX) &&
      (rule.values?.length ?? 0) > 1
    );
  }

  /**
   * A tag rule without the tags a menu leaves out, or nothing when it had values and none are left.
   */
  private keepRule(
    rule: GraphQLData<EventFilterRuleInputEntity>,
    blocked: ReadonlySet<string>,
  ): GraphQLData<EventFilterRuleInputEntity> | undefined {
    const values = rule.values ?? [];

    if (
      !rule.path.join(".").startsWith(TAG_FIELD_PREFIX) ||
      values.length === 0
    ) {
      return rule;
    }

    const kept = values.filter((value) => !blocked.has(value));

    return kept.length === 0 ? undefined : this.withValues(rule, kept);
  }

  /**
   * The filter with each any-of rule on a tag field split by branch, the branch being the child of the field's root a tag sits under: a tag of one branch is an alternative, every branch must hold.
   */
  private splitByBranch(
    filter: GraphQLData<EventFilterGroupInputEntity>,
    branches: TagBranches,
  ): GraphQLData<EventFilterGroupInputEntity> {
    const rules: GraphQLData<EventFilterRuleInputEntity>[] = [];
    const groups: GraphQLData<EventFilterGroupInputEntity>[] = [];

    for (const rule of filter.rules ?? []) {
      const parts = this.isBranchRule(rule)
        ? this.groupByBranch(
            rule.values,
            branches.get(rule.path.join(".").slice(TAG_FIELD_PREFIX.length)),
          )
        : [];

      if (parts.length < 2) {
        rules.push(rule);
      } else {
        groups.push({
          combinator: EventFilterCombinator.AND,
          groups: [],
          rules: parts.map((values) => this.withValues(rule, values)),
        });
      }
    }

    for (const group of filter.groups ?? []) {
      groups.push(this.splitByBranch(group, branches));
    }

    return { combinator: filter.combinator, groups, rules };
  }

  /**
   * The filter with each rule's operator read from its typed filterOperator, which wins over the string operator when both are sent; a rule with neither is a bad request.
   */
  private withOperators(
    filter: GraphQLData<EventFilterGroupInputEntity>,
  ): GraphQLData<EventFilterGroupInputEntity> {
    return {
      combinator: filter.combinator,
      groups: (filter.groups ?? []).map((group) => this.withOperators(group)),
      rules: (filter.rules ?? []).map(({ filterOperator, ...rule }) => {
        const operator = filterOperator ?? rule.operator;

        if (operator === undefined || operator === null) {
          throw new BadRequestException(
            "A filter rule names its operator with filterOperator, one of the FilterOperator values, or operator.",
          );
        }

        return { ...rule, operator };
      }),
    };
  }

  /**
   * A copy of a rule with other values, keeping its negation, operator and path.
   */
  private withValues(
    rule: GraphQLData<EventFilterRuleInputEntity>,
    values: string[],
  ): GraphQLData<EventFilterRuleInputEntity> {
    return {
      ...(rule.negated === undefined ? {} : { negated: rule.negated }),
      operator: rule.operator ?? "",
      path: rule.path,
      values,
    };
  }

  // 🌎 Public Methods

  /**
   * The filter facets: the tag roots the flag offers, with the tags beneath them.
   */
  public facets(rows: readonly FacetRow[]): Facet[] {
    return this.tagsService.offer(rows, "filter");
  }

  /**
   * The same filter without the tags a flag keeps out, its any-of rules split by branch.
   */
  public sanitize(
    filter: GraphQLData<EventFilterGroupInputEntity> | null | undefined,
    index: TagIndex,
  ): GraphQLData<EventFilterGroupInputEntity> | null | undefined {
    if (filter === null || filter === undefined) {
      return filter;
    }

    const kept = this.dropBlocked(
      this.withOperators(filter),
      this.tagsService.findBlocked(index, "filter"),
    );

    return this.hasBranchRule(kept)
      ? this.splitByBranch(kept, this.findBranches(index))
      : kept;
  }
}
