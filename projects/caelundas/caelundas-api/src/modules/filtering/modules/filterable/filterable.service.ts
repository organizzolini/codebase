import { BadRequestException, Injectable } from "@nestjs/common";

import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../tags/tags.service";
import {
  CALENDAR_FIELD_IDS,
  NUMBER_OPERATORS,
  TAG_FIELD_PREFIX,
  TAG_OPERATORS,
} from "../event-filter-calendar-fields/event-filter-calendar-fields.constants";

import { EventFilterCombinator } from "./event-filter-combinator.entities";

import type { TagIndex } from "../../../tags/tags.types";
import type { EventFilterRuleInputEntity } from "./event-filter-rule.entities";
import type { EventFilterGroupInputEntity } from "./event-filter.entities";
import type {
  BranchedPath,
  NormalizedFilterGroup,
  TagBranches,
} from "./filterable.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the isFilterable and isGroupable flags: rejects a filter naming a tag
 * both keep out, and splits any-of rules by branch.
 */
@Injectable()
export class FilterableService {
  // 🏗 Dependency Injection

  constructor(
    private readonly naturalOrder: NaturalOrderService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  private readonly calendarFields = new Set<string>(
    Object.values(CALENDAR_FIELD_IDS),
  );

  private readonly numberOperators = new Set<string>(
    Object.values(NUMBER_OPERATORS),
  );

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Normalizes the filter while rejecting any rule naming a tag both flags keep out.
   */
  private assertAllowed(
    filter: GraphQLData<EventFilterGroupInputEntity>,
    blocked: ReadonlySet<string>,
    index: TagIndex,
  ): NormalizedFilterGroup {
    const rules: GraphQLData<EventFilterRuleInputEntity>[] = [];
    const groups: NormalizedFilterGroup[] = [];

    // Loops rather than callbacks keep the call stacks shallow.
    for (const rule of filter.rules ?? []) {
      this.assertRuleAllowed(rule, blocked, index);
      rules.push(rule);
    }

    for (const group of filter.groups ?? []) {
      groups.push(this.assertAllowed(group, blocked, index));
    }

    return { combinator: filter.combinator, groups, rules };
  }

  /**
   * Rejects a tag number rule whose root tag is kept out by both isFilterable and isGroupable.
   */
  private assertNumberRuleAllowed(
    fieldId: string,
    blocked: ReadonlySet<string>,
    index: TagIndex,
  ): void {
    const isTagField = fieldId.startsWith(TAG_FIELD_PREFIX);
    const rootKey = isTagField
      ? fieldId.slice(TAG_FIELD_PREFIX.length)
      : fieldId;

    if (!isTagField && this.calendarFields.has(rootKey)) {
      return;
    }

    const rootId = index.idByKey.get(rootKey);

    if (rootId !== undefined && blocked.has(rootId)) {
      throw new BadRequestException(
        `The tag ${rootKey} cannot be filtered by: its isFilterable and isGroupable flags are off.`,
      );
    }
  }

  /**
   * Rejects a tag rule naming any tag kept out by both isFilterable and isGroupable.
   */
  private assertRuleAllowed(
    rule: GraphQLData<EventFilterRuleInputEntity>,
    blocked: ReadonlySet<string>,
    index: TagIndex,
  ): void {
    const fieldId = rule.path.join(".");

    if (this.numberOperators.has(rule.filterOperator)) {
      this.assertNumberRuleAllowed(fieldId, blocked, index);

      return;
    }

    const values = rule.values ?? [];

    if (
      (fieldId !== "" && !fieldId.startsWith(TAG_FIELD_PREFIX)) ||
      values.length === 0
    ) {
      return;
    }

    for (const value of values) {
      const id = index.idByKey.get(value);

      if (id !== undefined && blocked.has(id)) {
        throw new BadRequestException(
          `The tag ${value} cannot be filtered by: its isFilterable and isGroupable flags are off.`,
        );
      }
    }
  }

  /**
   * Tag ids kept out of filters: neither isFilterable nor isGroupable.
   */
  private findBlocked(index: TagIndex): Set<string> {
    const filterBlocked = this.tagsService.findBlocked(index, "filter");
    const groupBlocked = this.tagsService.findBlocked(index, "group");
    const blocked = new Set<string>();

    for (const id of filterBlocked) {
      if (groupBlocked.has(id)) {
        blocked.add(id);
      }
    }

    return blocked;
  }

  /**
   * Each tag's branch under each root: the root's child (or nested classifying branch) on its shortest path, the lowest rank first when paths tie.
   */
  private findBranches(index: TagIndex): TagBranches {
    const branches = new Map<string, Map<string, string>>();
    const nested = this.findNestedBranches(index);

    for (const paths of index.paths.values()) {
      const [best] = paths
        .filter((path): path is BranchedPath => path.branchId !== null)
        .toSorted(
          (left, right) =>
            left.depth - right.depth ||
            this.naturalOrder.compareText(left.rankPath, right.rankPath),
        );

      if (best === undefined) {
        continue;
      }

      const branchOf = branches.get(best.rootKey) ?? new Map<string, string>();
      const step = best.ids[2];

      branchOf.set(
        best.tagKey,
        step !== undefined && nested.has(step) ? step : best.branchId,
      );
      branches.set(best.rootKey, branchOf);
    }

    return branches;
  }

  /**
   * Depth-2 nodes whose descendants include one of their own siblings: orthogonal sub-branches such as Element under Zodiac or Polarity under Planet.
   */
  private findNestedBranches(index: TagIndex): Set<string> {
    const nested = new Set<string>();

    for (const rootId of index.roots) {
      for (const branchId of index.children.get(rootId) ?? []) {
        const siblings = index.children.get(branchId) ?? [];

        for (const childId of siblings) {
          if (
            siblings.some((other) => index.ancestors.get(other)?.has(childId))
          ) {
            nested.add(childId);
          }
        }
      }
    }

    return nested;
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
  private hasBranchRule(filter: NormalizedFilterGroup): boolean {
    return (
      filter.rules.some((rule) => this.isBranchRule(rule)) ||
      filter.groups.some((group) => this.hasBranchRule(group))
    );
  }

  /**
   * Whether a rule picks any of several tags of one tag field, which is the only kind the branches split.
   */
  private isBranchRule(
    rule: GraphQLData<EventFilterRuleInputEntity>,
  ): rule is GraphQLData<EventFilterRuleInputEntity> & { values: string[] } {
    return (
      rule.filterOperator === TAG_OPERATORS.isAnyOf &&
      rule.negated !== true &&
      rule.path.join(".").startsWith(TAG_FIELD_PREFIX) &&
      (rule.values?.length ?? 0) > 1
    );
  }

  /**
   * The filter with each any-of rule on a tag field split by branch, the branch being the child of the field's root a tag sits under: a tag of one branch is an alternative, every branch must hold.
   */
  private splitByBranch(
    filter: NormalizedFilterGroup,
    branches: TagBranches,
  ): NormalizedFilterGroup {
    const rules: GraphQLData<EventFilterRuleInputEntity>[] = [];
    const groups: NormalizedFilterGroup[] = [];

    for (const rule of filter.rules) {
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

    for (const group of filter.groups) {
      groups.push(this.splitByBranch(group, branches));
    }

    return { combinator: filter.combinator, groups, rules };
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
      filterOperator: rule.filterOperator,
      path: rule.path,
      values,
    };
  }

  // 🌎 Public Methods

  /**
   * The filter checked against isFilterable and isGroupable, with any-of rules split by branch.
   */
  public sanitize(
    filter: GraphQLData<EventFilterGroupInputEntity> | null | undefined,
    index: TagIndex,
  ): GraphQLData<EventFilterGroupInputEntity> | null | undefined {
    if (filter === null || filter === undefined) {
      return filter;
    }

    const normalized = this.assertAllowed(
      filter,
      this.findBlocked(index),
      index,
    );

    return this.hasBranchRule(normalized)
      ? this.splitByBranch(normalized, this.findBranches(index))
      : normalized;
  }
}
