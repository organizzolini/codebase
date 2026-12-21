import { BadRequestException, Injectable } from "@nestjs/common";

import { TagsService } from "../../../tags/tags.service";
import {
  CALENDAR_FIELD_IDS,
  TAG_FIELD_PREFIX,
} from "../event-filter-calendar-fields/event-filter-calendar-fields.constants";

import { NUMBER_OPERATORS } from "./event-filter-rule.entities";

import type { TagIndex } from "../../../tags/tags.types";
import type {
  EventFilterGroupInput,
  EventFilterRuleInput,
  NormalizedFilterGroup,
} from "./filterable.types";

/**
 * Reads the isFilterable and isGroupable flags: rejects a filter naming a tag
 * both keep out.
 */
@Injectable()
export class FilterableService {
  // 🏗 Dependency Injection

  constructor(private readonly tagsService: TagsService) {}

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
    filter: EventFilterGroupInput,
    blocked: ReadonlySet<string>,
    index: TagIndex,
  ): NormalizedFilterGroup {
    const rules: EventFilterRuleInput[] = [];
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
    rule: EventFilterRuleInput,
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

  // 🌎 Public Methods

  /**
   * The filter checked against isFilterable and isGroupable.
   */
  public sanitize(
    filter: EventFilterGroupInput | null | undefined,
    index: TagIndex,
  ): EventFilterGroupInput | null | undefined {
    if (filter === null || filter === undefined) {
      return filter;
    }

    return this.assertAllowed(filter, this.findBlocked(index), index);
  }
}
