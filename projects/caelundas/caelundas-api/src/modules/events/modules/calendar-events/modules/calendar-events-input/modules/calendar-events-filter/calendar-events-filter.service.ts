import { BadRequestException, Injectable } from "@nestjs/common";

import { EventFilterCombinator } from "../../../../../../../filtering/event-filter-combinator.entities";
import { DISCRETE_OPERATORS } from "../../../../../../../filtering/event-filter-rule.entities";
import {
  CALENDAR_FIELD_IDS,
  TAG_FIELD_PREFIX,
  TIME_PERIOD_IDS,
} from "../../../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { GroupingPeriodsService } from "../../../../../grouping/modules/grouping-periods/grouping-periods.service";

import type {
  EventFilterGroupInput,
  EventFilterRuleInput,
} from "../../../../../../../filtering/filtering.types";
import type { TagIndex } from "../../../../../../../tags/tags.types";
import type { FilterItemInputEntity } from "../../../../calendar-events.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Validates and translates calendarEvents FilterItemInput trees into
 * internal EventFilterGroupInput structures.
 */
@Injectable()
export class CalendarEventsFilterService {
  // 🏗 Dependency Injection

  constructor(
    private readonly groupingPeriodsService: GroupingPeriodsService,
  ) {}

  // 🔐 Private Fields

  private readonly calendarFields = new Set<string>(
    Object.values(CALENDAR_FIELD_IDS),
  );

  private readonly tagOperators = new Set<string>(
    Object.values(DISCRETE_OPERATORS),
  );

  private readonly timePeriods = new Set<string>(TIME_PERIOD_IDS);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Appends one FilterItemInput as a rule or nested group, pushing negation down via De Morgan.
   */
  private appendFilterItem(
    target: {
      groups: EventFilterGroupInput[];
      rules: EventFilterRuleInput[];
    },
    item: GraphQLData<FilterItemInputEntity>,
    context: Readonly<{
      index: TagIndex;
      inheritedNegate: boolean;
    }>,
  ): void {
    const kind = this.classifyFilterItem(item);
    const negate = context.inheritedNegate !== (item.negated === true);

    if (kind === "rule") {
      target.rules.push(this.toFilterRule(item, negate, context.index));

      return;
    }

    target.groups.push(this.toNestedGroup(item, negate, context.index));
  }

  /**
   * Rejects tag:-prefixed values in tag-operator rules.
   */
  private assertBareTagValues(values: readonly string[]): void {
    for (const value of values) {
      if (value.startsWith(TAG_FIELD_PREFIX)) {
        throw new BadRequestException(
          `Tag keys must not use the "${TAG_FIELD_PREFIX}" prefix: "${value}".`,
        );
      }
    }
  }

  /**
   * Classifies one FilterItemInput as rule or group, rejecting mixed or empty items.
   */
  private classifyFilterItem(
    item: GraphQLData<FilterItemInputEntity>,
  ): "group" | "rule" {
    const hasRule = [item.field, item.operator, item.values].some(
      (value) => value !== undefined && value !== null,
    );
    const hasGroup = [item.combinator, item.items].some(
      (value) => value !== undefined && value !== null,
    );

    if (hasRule && hasGroup) {
      throw new BadRequestException(
        "A filter item must be either a rule or a group, not both.",
      );
    }

    if (!hasRule && !hasGroup) {
      throw new BadRequestException(
        "A filter item must provide an operator for a rule or a combinator for a group.",
      );
    }

    return hasRule ? "rule" : "group";
  }

  /**
   * Converts an optional rule field into a FilteringService path array, rejecting tag: prefixes and unknown tags.
   */
  private toFilterPath(
    field: null | string | undefined,
    index: TagIndex,
  ): string[] {
    if (field === null || field === undefined || field === "") {
      return [];
    }

    if (field.startsWith(TAG_FIELD_PREFIX)) {
      throw new BadRequestException(
        `Tag keys must not use the "${TAG_FIELD_PREFIX}" prefix: "${field}".`,
      );
    }

    if (
      this.calendarFields.has(field) ||
      this.timePeriods.has(this.groupingPeriodsService.normalizeField(field))
    ) {
      return [field];
    }

    if (!index.idByKey.has(field)) {
      throw new BadRequestException(`Unknown tag "${field}".`);
    }

    return [`${TAG_FIELD_PREFIX}${field}`];
  }

  /**
   * Converts one rule FilterItemInput into an EventFilterRuleInput.
   */
  private toFilterRule(
    item: GraphQLData<FilterItemInputEntity>,
    negated: boolean,
    index: TagIndex,
  ): EventFilterRuleInput {
    if (item.operator === null || item.operator === undefined) {
      throw new BadRequestException("A filter rule requires an operator.");
    }

    const values = item.values ?? [];
    const isCalendarField =
      typeof item.field === "string" && this.calendarFields.has(item.field);

    if (!isCalendarField && this.tagOperators.has(item.operator)) {
      this.assertBareTagValues(values);
    }

    return {
      filterOperator: item.operator,
      ...(negated ? { negated: true } : {}),
      path: this.toFilterPath(item.field, index),
      values,
    };
  }

  /**
   * Converts one nested group FilterItemInput into an EventFilterGroupInput.
   */
  private toNestedGroup(
    item: GraphQLData<FilterItemInputEntity>,
    negated: boolean,
    index: TagIndex,
  ): EventFilterGroupInput {
    if (item.combinator === null || item.combinator === undefined) {
      throw new BadRequestException("A filter group requires a combinator.");
    }

    const combinator = negated
      ? item.combinator === EventFilterCombinator.AND
        ? EventFilterCombinator.OR
        : EventFilterCombinator.AND
      : item.combinator;
    const child = {
      combinator,
      groups: [] as EventFilterGroupInput[],
      rules: [] as EventFilterRuleInput[],
    };

    for (const nested of item.items ?? []) {
      this.appendFilterItem(child, nested, {
        index,
        inheritedNegate: negated,
      });
    }

    return child;
  }

  // 🌎 Public Methods

  /**
   * Converts top-level FilterItemInput entries into an AND-ed EventFilterGroupInput.
   */
  public toFilterGroup(
    items: null | readonly GraphQLData<FilterItemInputEntity>[] | undefined,
    index: TagIndex,
  ): EventFilterGroupInput | null {
    if (items === null || items === undefined || items.length === 0) {
      return null;
    }

    const root = {
      combinator: EventFilterCombinator.AND,
      groups: [] as EventFilterGroupInput[],
      rules: [] as EventFilterRuleInput[],
    };

    for (const item of items) {
      this.appendFilterItem(root, item, { index, inheritedNegate: false });
    }

    return root;
  }
}
