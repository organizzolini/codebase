import { Injectable } from "@nestjs/common";
import { InjectEntityManager } from "@nestjs/typeorm";
import { EntityManager } from "typeorm";

import {
  TAG_FIELD_PREFIX,
  TAG_OPERATORS,
} from "../filtering/modules/query-building/event-filter-fields.constants";
import { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";

import { BLOCKED_TAGS_SQL, TAG_BRANCHES_SQL } from "./tag-flags.constants";

import type { EventFilterRuleEntity } from "../filtering/modules/rules/event-filter-rule.entities";
import type { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import type { EventGroupLevelEntity } from "../grouping/event-group-level.entities";
import type { BlockedTags, TagBranches, TagInputs } from "./tag-flags.types";

/**
 * Cleans the tags a query names. It drops, silently, those the menus leave out: a filter value, a group level or a color level whose tag has a false flag is ignored, never an error. It also splits an any-of tag rule by branch, so the branches of one field all hold.
 */
@Injectable()
export class TagFlagsService {
  // 🏗 Dependency Injection

  constructor(@InjectEntityManager() private readonly manager: EntityManager) {}

  // 🔏 Private Methods

  /**
   * The ids of the tags a false flag keeps out of filters and of groupings.
   */
  private async findBlocked(): Promise<BlockedTags> {
    const rows =
      await this.manager.query<
        { id: string; is_filterable: boolean; is_groupable: boolean }[]
      >(BLOCKED_TAGS_SQL);
    const filter = new Set<string>();
    const group = new Set<string>();

    for (const row of rows) {
      if (!row.is_filterable) {
        filter.add(row.id);
      }

      if (!row.is_groupable) {
        group.add(row.id);
      }
    }

    return { filter, group };
  }

  /**
   * Each tag's branch under each root, read from the tag graph.
   */
  private async findBranches(): Promise<TagBranches> {
    const rows =
      await this.manager.query<
        { branch_id: string; root_id: string; tag_id: string }[]
      >(TAG_BRANCHES_SQL);
    const branches = new Map<string, Map<string, string>>();

    for (const row of rows) {
      const branchOf = branches.get(row.root_id) ?? new Map<string, string>();

      branchOf.set(row.tag_id, row.branch_id);
      branches.set(row.root_id, branchOf);
    }

    return branches;
  }

  /**
   * The branch each of a rule's tags belongs to, as groups of values in order; the tags no branch is known for join the first group, where they match nothing as before.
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
   * Whether a filter holds a rule the branches could split, so they are only read when needed.
   */
  private hasBranchRule(
    filter: EventFilterGroupEntity | null | undefined,
  ): boolean {
    if (filter === null || filter === undefined) {
      return false;
    }

    for (const rule of filter.rules ?? []) {
      if (this.isBranchRule(rule)) {
        return true;
      }
    }

    for (const group of filter.groups ?? []) {
      if (this.hasBranchRule(group)) {
        return true;
      }
    }

    return false;
  }

  /**
   * Whether a rule picks any of several tags of one tag field, which is the only kind the branches split.
   */
  private isBranchRule(rule: EventFilterRuleEntity): boolean {
    return (
      rule.operator === TAG_OPERATORS.isAnyOf &&
      rule.negated !== true &&
      rule.path.join(".").startsWith(TAG_FIELD_PREFIX) &&
      (rule.values?.length ?? 0) > 1
    );
  }

  /**
   * One level without the tags a menu leaves out, or nothing when it names only such tags.
   */
  private keepLevel(
    level: EventGroupLevelEntity | null | undefined,
    blocked: ReadonlySet<string>,
  ): EventGroupLevelEntity | undefined {
    if (
      level === null ||
      level === undefined ||
      blocked.has(this.readRoot(level)) ||
      blocked.has(level.parent ?? "")
    ) {
      return undefined;
    }

    if (level.tags === null || level.tags === undefined) {
      return level;
    }

    const tags: string[] = [];

    for (const tag of level.tags) {
      if (!blocked.has(tag)) {
        tags.push(tag);
      }
    }

    return tags.length === 0
      ? undefined
      : {
          ...(level.depth === undefined ? {} : { depth: level.depth }),
          field: level.field,
          ...(level.parent === undefined ? {} : { parent: level.parent }),
          tags,
        };
  }

  /**
   * A tag rule without the tags a menu leaves out, or nothing when it had values and none are left.
   */
  private keepRule(
    rule: EventFilterRuleEntity,
    blocked: ReadonlySet<string>,
  ): EventFilterRuleEntity | undefined {
    const values = rule.values ?? [];

    if (
      !rule.path.join(".").startsWith(TAG_FIELD_PREFIX) ||
      values.length === 0
    ) {
      return rule;
    }

    const kept: string[] = [];

    for (const value of values) {
      if (!blocked.has(value)) {
        kept.push(value);
      }
    }

    return kept.length === 0
      ? undefined
      : {
          ...(rule.negated === undefined ? {} : { negated: rule.negated }),
          operator: rule.operator,
          path: rule.path,
          values: kept,
        };
  }

  /**
   * The tag a level names that is a root: the one its field holds, or none for a calendar field.
   */
  private readRoot(level: EventGroupLevelEntity): string {
    return level.field.startsWith(TAG_FIELD_PREFIX)
      ? level.field.slice(TAG_FIELD_PREFIX.length)
      : "";
  }

  /**
   * The filter without the tags a menu leaves out: a rule left with none of its values is dropped, silently.
   */
  private sanitizeFilter(
    filter: EventFilterGroupEntity | null | undefined,
    blocked: ReadonlySet<string>,
  ): EventFilterGroupEntity | null | undefined {
    if (filter === null || filter === undefined || blocked.size === 0) {
      return filter;
    }

    const rules: EventFilterRuleEntity[] = [];
    const groups: EventFilterGroupEntity[] = [];

    // Loops rather than callbacks keep the call stacks shallow.
    for (const rule of filter.rules ?? []) {
      const kept = this.keepRule(rule, blocked);

      if (kept !== undefined) {
        rules.push(kept);
      }
    }

    for (const group of filter.groups ?? []) {
      const kept = this.sanitizeFilter(group, blocked);

      if (kept !== null && kept !== undefined) {
        groups.push(kept);
      }
    }

    return { combinator: filter.combinator, groups, rules };
  }

  /**
   * The levels without those that name a tag a menu leaves out: a level left with none of its tags is dropped.
   */
  private sanitizeLevels(
    levels: null | readonly EventGroupLevelEntity[] | undefined,
    blocked: ReadonlySet<string>,
  ): EventGroupLevelEntity[] | null | undefined {
    if (levels === null || levels === undefined) {
      return levels;
    }

    const kept: EventGroupLevelEntity[] = [];

    for (const level of levels) {
      const next = this.keepLevel(level, blocked);

      if (next !== undefined) {
        kept.push(next);
      }
    }

    return kept;
  }

  /**
   * The filter with each any-of rule on a tag field split by branch, the branch being the child of the field's root a tag sits under: a tag of one branch is an alternative to the others of it, and the branches all have to hold, so Transit with Aries and Taurus is transits of those signs, not every transit and every Aries.
   */
  private splitByBranch(
    filter: EventFilterGroupEntity,
    branches: TagBranches,
  ): EventFilterGroupEntity {
    const rules: EventFilterRuleEntity[] = [];
    const groups: EventFilterGroupEntity[] = [];

    // Loops rather than callbacks keep the call stacks shallow.
    for (const rule of filter.rules ?? []) {
      const parts = this.isBranchRule(rule)
        ? this.groupByBranch(
            rule.values ?? [],
            branches.get(rule.path.join(".").slice(TAG_FIELD_PREFIX.length)),
          )
        : [];

      if (parts.length < 2) {
        rules.push(rule);
      } else {
        const split: EventFilterRuleEntity[] = [];

        for (const values of parts) {
          split.push({
            ...(rule.negated === undefined ? {} : { negated: rule.negated }),
            operator: rule.operator,
            path: rule.path,
            values,
          });
        }

        groups.push({
          combinator: EventFilterCombinator.AND,
          groups: [],
          rules: split,
        });
      }
    }

    for (const group of filter.groups ?? []) {
      groups.push(this.splitByBranch(group, branches));
    }

    return { combinator: filter.combinator, groups, rules };
  }

  // 🌎 Public Methods

  /**
   * The same inputs without the tags a flag keeps out; reads the flags only when there is a filter or a grouping to clean.
   */
  public async sanitize(inputs: Readonly<TagInputs>): Promise<TagInputs> {
    const { colorBy, filter, levels } = inputs;
    const present = [colorBy, filter, levels].some(
      (input) => input !== null && input !== undefined,
    );

    if (!present) {
      return inputs;
    }

    const blocked = await this.findBlocked();

    const kept = this.sanitizeFilter(filter, blocked.filter);

    return {
      colorBy: this.keepLevel(colorBy, blocked.group) ?? null,
      filter:
        kept !== null && kept !== undefined && this.hasBranchRule(kept)
          ? this.splitByBranch(kept, await this.findBranches())
          : kept,
      levels: this.sanitizeLevels(levels, blocked.group),
    };
  }
}
