import { BadRequestException, Injectable } from "@nestjs/common";

import { ConditionOperator } from "@codebase/interface";

import {
  EVENT_FILTER_COMBINATORS,
  FILTER_OPERATORS,
} from "../../../../../../../filtering/filtering.constants";
import {
  ATTRIBUTE_FIELD_PREFIX,
  CALENDAR_FIELD_IDS,
  TIME_PERIOD_IDS,
} from "../../../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";

import { NUMBER, SHARED_COMPARISONS } from "./calendar-events-filter.constants";

import type { AttributeIndex } from "../../../../../../../attributes/attributes.types";
import type {
  EventFilterCombinator,
  EventFilterGroupInput,
  EventFilterRuleInput,
  FilterOperator,
} from "../../../../../../../filtering/filtering.types";
import type {
  FilterConditionValue,
  FilterItem,
  FilterNodeValue,
} from "./calendar-events-filter.types";

/**
 * Turns the shared filter tree into the event filter group the compiler reads.
 */
@Injectable()
export class CalendarEventsFilterService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  private readonly timePeriods = new Set<string>(TIME_PERIOD_IDS);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Any value of an attribute but those excepted. */
  private toAnyItem(
    { field, values }: FilterConditionValue,
    negated: boolean,
    index: AttributeIndex,
  ): FilterItem {
    const id = index.idByKey.get(field) ?? "";
    const excepted = new Set(values);
    const kept = (index.children.get(id) ?? [])
      .flatMap((child) => index.keyById.get(child) ?? [])
      .filter((key) => !excepted.has(key));
    const any = (keys: string[], isOpposite = false): EventFilterRuleInput => ({
      filterOperator: FILTER_OPERATORS.IS_ANY_OF,
      negated: negated !== isOpposite,
      path: [`${ATTRIBUTE_FIELD_PREFIX}${field}`],
      values: keys,
    });

    if (values.length === 0) return any([field]);
    if (kept.length > 0) return any(kept);

    // Every value excepted: nothing carries one.
    return this.toJoined(
      [any([field]), any([field], true)],
      EVENT_FILTER_COMBINATORS.AND,
      negated,
    );
  }

  /** A condition on an attribute's values or numbers. */
  private toAttributeItem(
    { field, operator, values }: FilterConditionValue,
    negated: boolean,
    index: AttributeIndex,
  ): FilterItem {
    if (!index.idByKey.has(field)) {
      throw new BadRequestException(`Unknown attribute "${field}".`);
    }

    const path = [`${ATTRIBUTE_FIELD_PREFIX}${field}`];
    const any = (keys: string[]): EventFilterRuleInput => ({
      filterOperator: FILTER_OPERATORS.IS_ANY_OF,
      negated,
      path,
      values: keys,
    });

    if (operator === ConditionOperator.ALL_OF) {
      return this.toJoined(
        values.map((value) => any([value])),
        EVENT_FILTER_COMBINATORS.AND,
        negated,
      );
    }

    if (operator === ConditionOperator.ANY) {
      return this.toAnyItem({ field, operator, values }, negated, index);
    }

    const isKeys =
      operator === ConditionOperator.IS &&
      !values.every((value) => NUMBER.test(value));

    return isKeys
      ? any(values)
      : this.toNumberItem({ field, operator, values }, path, negated);
  }

  /** A condition by its field: an event's own, a time step, or an attribute. */
  private toConditionItem(
    condition: FilterConditionValue,
    negated: boolean,
    index: AttributeIndex,
  ): FilterItem {
    const { field, operator } = condition;
    const own = this.toEventItem(condition, negated);

    if (own !== null) return own;
    if (index.idByKey.has(field)) {
      return this.toAttributeItem(condition, negated, index);
    }

    if (
      this.timePeriods.has(field) ||
      Object.values<string>(CALENDAR_FIELD_IDS).includes(field)
    ) {
      throw new BadRequestException(
        `A filter on "${field}" does not take "${operator}".`,
      );
    }

    throw new BadRequestException(`Unknown attribute "${field}".`);
  }

  /** A condition on an event's own field or a time step; null for neither. */
  private toEventItem(
    condition: FilterConditionValue,
    negated: boolean,
  ): FilterItem | null {
    const { field, operator, values } = condition;
    const rule = (
      filterOperator: FilterOperator,
      ruleValues: string[],
    ): EventFilterRuleInput => ({
      filterOperator,
      negated,
      path: [field],
      values: ruleValues,
    });
    // A range's open end is empty.
    const isNumbers = values.every((value) => !value || NUMBER.test(value));
    const isStep = this.timePeriods.has(field);

    switch (`${field} ${operator}`) {
      case `${CALENDAR_FIELD_IDS.date} ${ConditionOperator.BETWEEN}`: {
        const [first, last] = values;

        // An open end reaches as far as the calendar does.
        return rule(FILTER_OPERATORS.BETWEEN, [
          first || "0001-01-01",
          last || "9999-12-31",
        ]);
      }
      case `${CALENDAR_FIELD_IDS.text} ${ConditionOperator.CONTAINS}`: {
        return rule(FILTER_OPERATORS.CONTAINS, values);
      }
      default: {
        const isHour =
          field === CALENDAR_FIELD_IDS.hour && (!isStep || isNumbers);
        const isDuration =
          field === CALENDAR_FIELD_IDS.duration &&
          (operator !== ConditionOperator.IS || isNumbers);

        if (isHour || isDuration) {
          return this.toNumberItem(condition, [field], negated);
        }

        return isStep && operator === ConditionOperator.IS
          ? rule(FILTER_OPERATORS.IS_ANY_OF, values)
          : null;
      }
    }
  }

  /** A node as an item, `not` flipping the combinators and rules below it. */
  private toItem(
    node: FilterNodeValue,
    negated: boolean,
    index: AttributeIndex,
  ): FilterItem {
    if (node.not) return this.toItem(node.not, !negated, index);

    if (node.condition) {
      return this.toConditionItem(node.condition, negated, index);
    }

    const group = {
      combinator:
        Boolean(node.and) === negated
          ? EVENT_FILTER_COMBINATORS.OR
          : EVENT_FILTER_COMBINATORS.AND,
      groups: [] as EventFilterGroupInput[],
      rules: [] as EventFilterRuleInput[],
    };

    for (const child of node.and ?? node.or ?? []) {
      const item = this.toItem(child, negated, index);

      if ("combinator" in item) group.groups.push(item);
      else group.rules.push(item);
    }

    return group;
  }

  /** Rules made under `combinator`, its opposite when negated; one stands alone. */
  private toJoined(
    rules: EventFilterRuleInput[],
    combinator: EventFilterCombinator,
    negated: boolean,
  ): FilterItem {
    const [first] = rules;
    const opposite =
      combinator === EVENT_FILTER_COMBINATORS.AND
        ? EVENT_FILTER_COMBINATORS.OR
        : EVENT_FILTER_COMBINATORS.AND;

    return rules.length === 1 && first !== undefined
      ? first
      : { combinator: negated ? opposite : combinator, groups: [], rules };
  }

  /** A comparison with numbers, on an hour, a duration or a numbered attribute. */
  private toNumberItem(
    { field, operator, values }: FilterConditionValue,
    path: string[],
    negated: boolean,
  ): FilterItem {
    const rule = (
      filterOperator: FilterOperator,
      ruleValues: string[],
    ): EventFilterRuleInput => ({
      filterOperator,
      negated,
      path,
      values: ruleValues,
    });
    const [first = "", last = ""] = values;

    if (operator === ConditionOperator.BETWEEN) {
      if (first === "") return rule(FILTER_OPERATORS.LTE, [last]);
      if (last === "") return rule(FILTER_OPERATORS.GTE, [first]);

      return rule(FILTER_OPERATORS.BETWEEN, values);
    }

    if (operator === ConditionOperator.IS) {
      return this.toJoined(
        values.map((value) => rule(FILTER_OPERATORS.EQ, [value])),
        EVENT_FILTER_COMBINATORS.OR,
        negated,
      );
    }

    const compared = SHARED_COMPARISONS[operator];

    if (compared === undefined) {
      throw new BadRequestException(
        `A filter on "${field}" does not take "${operator}".`,
      );
    }

    return rule(compared, values);
  }

  // 🌎 Public Methods

  /** The filter tree as one group; null for none. */
  public toFilterGroup(
    root: FilterNodeValue | null | undefined,
    index: AttributeIndex,
  ): EventFilterGroupInput | null {
    if (!root) return null;

    const item = this.toItem(root, false, index);

    return "combinator" in item
      ? item
      : { combinator: EVENT_FILTER_COMBINATORS.AND, groups: [], rules: [item] };
  }
}
