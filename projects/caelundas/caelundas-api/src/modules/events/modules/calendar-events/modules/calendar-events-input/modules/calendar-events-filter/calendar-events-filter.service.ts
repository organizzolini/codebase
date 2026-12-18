import { BadRequestException, Injectable } from "@nestjs/common";

import {
  CALENDAR_FIELD_IDS,
  TAG_FIELD_PREFIX,
  TAG_OPERATOR_NAMES,
  TIME_PERIOD_IDS,
} from "../../../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { EventFilterCombinator } from "../../../../../../../filtering/modules/filterable/event-filter-combinator.entities";
import { GroupingPeriodsService } from "../../../../../../../grouping/modules/grouping-periods/grouping-periods.service";

import type { EventFilterRuleInputEntity } from "../../../../../../../filtering/modules/filterable/event-filter-rule.entities";
import type { EventFilterGroupInputEntity } from "../../../../../../../filtering/modules/filterable/event-filter.entities";
import type { TagIndex } from "../../../../../../../tags/tags.types";
import type { FilterItemInputEntity } from "../../../../calendar-events.inputs";
import type { GraphQLData } from "@codebase/interface";

/**
 * Validates and translates calendarEvents FilterItemInput trees into
 * internal EventFilterGroupInputEntity structures.
 */
@Injectable()
export class CalendarEventsFilterService {
  // 🏗 Dependency Injection

  constructor(private readonly periodsService: GroupingPeriodsService) {}

  // 🔐 Private Fields

  private readonly calendarFields = new Set<string>(
    Object.values(CALENDAR_FIELD_IDS),
  );

  private readonly tagOperators = new Set<string>(TAG_OPERATOR_NAMES);

  private readonly timePeriods = new Set<string>(TIME_PERIOD_IDS);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Appends one FilterItemInput as a rule or nested group, pushing negation down via De Morgan.
   */
  private appendFilterItem(
    target: {
      groups: GraphQLData<EventFilterGroupInputEntity>[];
      rules: GraphQLData<EventFilterRuleInputEntity>[];
    },
    item: GraphQLData<FilterItemInputEntity>,
    context: Readonly<{
      index?: TagIndex | undefined;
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
   * Validates that a tag rule field names a known, allowed tag or a structural ancestor of permitted descendants.
   */
  private assertTagFieldAllowed(
    field: string,
    options: Readonly<{
      index: TagIndex;
      isTagOperator: boolean;
      values: readonly string[];
    }>,
  ): void {
    const { index, isTagOperator, values } = options;
    const fieldId = index.idByKey.get(field);

    if (fieldId === undefined) {
      throw new BadRequestException(`Unknown tag "${field}".`);
    }

    const node = index.nodes.get(fieldId);

    if (node !== undefined && (node.isFilterable || node.isGroupable)) {
      return;
    }

    const allowedByDescendants =
      isTagOperator &&
      values.length > 0 &&
      values.every((value) =>
        this.isPermittedDescendant(value, fieldId, index),
      );

    if (!allowedByDescendants) {
      throw new BadRequestException(
        `The tag ${field} cannot be filtered by: its isFilterable and isGroupable flags are off.`,
      );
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
   * Whether a tag key names a permitted filterable or groupable descendant of an ancestor tag.
   */
  private isPermittedDescendant(
    value: string,
    ancestorId: string,
    index: TagIndex,
  ): boolean {
    const id = index.idByKey.get(value);

    if (id === undefined) {
      return false;
    }

    const node = index.nodes.get(id);

    return (
      node !== undefined &&
      (node.isFilterable || node.isGroupable) &&
      index.ancestors.get(id)?.has(ancestorId) === true
    );
  }

  /**
   * Converts an optional rule field into a FilteringService path array, rejecting tag: prefixes and blocked fields.
   */
  private toFilterPath(
    field: null | string | undefined,
    options: Readonly<{
      index?: TagIndex | undefined;
      isTagOperator: boolean;
      values: readonly string[];
    }>,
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
      this.timePeriods.has(this.periodsService.normalizeField(field))
    ) {
      return [field];
    }

    if (options.index !== undefined) {
      this.assertTagFieldAllowed(field, {
        index: options.index,
        isTagOperator: options.isTagOperator,
        values: options.values,
      });
    }

    return [`${TAG_FIELD_PREFIX}${field}`];
  }

  /**
   * Converts one rule FilterItemInput into an EventFilterRuleInputEntity.
   */
  private toFilterRule(
    item: GraphQLData<FilterItemInputEntity>,
    negated: boolean,
    index?: TagIndex,
  ): GraphQLData<EventFilterRuleInputEntity> {
    if (item.operator === null || item.operator === undefined) {
      throw new BadRequestException("A filter rule requires an operator.");
    }

    const values = item.values ?? [];
    const isCalendarField =
      typeof item.field === "string" && this.calendarFields.has(item.field);
    const isTagOperator = this.tagOperators.has(item.operator);

    if (!isCalendarField && isTagOperator) {
      this.assertBareTagValues(values);
    }

    return {
      filterOperator: item.operator,
      ...(negated ? { negated: true } : {}),
      path: this.toFilterPath(item.field, { index, isTagOperator, values }),
      values,
    };
  }

  /**
   * Converts one nested group FilterItemInput into an EventFilterGroupInputEntity.
   */
  private toNestedGroup(
    item: GraphQLData<FilterItemInputEntity>,
    negated: boolean,
    index?: TagIndex,
  ): GraphQLData<EventFilterGroupInputEntity> {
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
      groups: [] as GraphQLData<EventFilterGroupInputEntity>[],
      rules: [] as GraphQLData<EventFilterRuleInputEntity>[],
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
   * Converts top-level FilterItemInput entries into an AND-ed EventFilterGroupInputEntity.
   */
  public toFilterGroup(
    items: null | readonly GraphQLData<FilterItemInputEntity>[] | undefined,
    index?: TagIndex,
  ): GraphQLData<EventFilterGroupInputEntity> | null {
    if (items === null || items === undefined || items.length === 0) {
      return null;
    }

    const root = {
      combinator: EventFilterCombinator.AND,
      groups: [] as GraphQLData<EventFilterGroupInputEntity>[],
      rules: [] as GraphQLData<EventFilterRuleInputEntity>[],
    };

    for (const item of items) {
      this.appendFilterItem(root, item, { index, inheritedNegate: false });
    }

    return root;
  }
}
