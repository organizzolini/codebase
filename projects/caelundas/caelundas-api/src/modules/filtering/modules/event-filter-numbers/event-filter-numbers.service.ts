import { Injectable } from "@nestjs/common";

import {
  CALENDAR_FIELD_IDS,
  COMPARISONS,
  NUMBER_OPERATORS,
} from "../event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import type { EventRecord } from "../../../events/events.types";
import type { TagIndex } from "../../../tags/tags.types";
import type {
  EventFilterRule,
  EventPredicate,
  NumberCondition,
} from "../../filtering.types";

/**
 * Compares the numbers a rule names with an event's: its hour, its duration
 * and the number a tag's name ends in.
 */
@Injectable()
export class EventFilterNumbersService {
  // 🏗 Dependency Injection

  constructor(private readonly valuesService: EventFilterValuesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The number a tag's name ends in, such as 6 for Harmonic 6, or none.
   */
  private readTagNumber(name: string | undefined): null | number {
    const digits = /\d+$/u.exec(String(name))?.[0];

    return digits === undefined ? null : Number(digits);
  }

  // 🌎 Public Methods

  /**
   * A rule on the hour or the duration in minutes, as a test of an event.
   */
  public compileCalendarNumberRule(
    rule: EventFilterRule,
    fieldId: string,
  ): EventPredicate | null {
    const condition = this.compileNumberCondition(rule);

    if (condition === null) {
      return null;
    }

    const read = (event: EventRecord): number =>
      fieldId === CALENDAR_FIELD_IDS.hour
        ? event.startLocalHour
        : event.durationMinutes;

    return (event) => condition.test(read(event)) !== condition.negated;
  }

  /**
   * Reads a rule's operands and operator as a test of one number.
   */
  public compileNumberCondition(rule: EventFilterRule): null | NumberCondition {
    const { operator } = rule;
    const operands = this.isRangeOperator(operator)
      ? this.valuesService.readNumberRange(rule.values)
      : this.valuesService.readSingleNumber(rule.values);
    const negated =
      operator === NUMBER_OPERATORS.neq ||
      operator === NUMBER_OPERATORS.notBetween;

    if (operands === null) {
      return null;
    }

    const [first, second] = operands;

    if (second !== undefined) {
      return {
        negated,
        operands: [first, second],
        test: (value) => value >= first && value <= second,
      };
    }

    const compare = Object.hasOwn(COMPARISONS, operator)
      ? COMPARISONS[operator]
      : undefined;

    return compare === undefined
      ? null
      : {
          negated,
          operands: [first],
          test: (value) => compare(value, first),
        };
  }

  /**
   * A rule on a tag field's numbers: some tag the event carries beneath the root meets it.
   */
  public compileTagNumberRule(
    rootKey: string,
    rule: EventFilterRule,
    index: TagIndex,
  ): EventPredicate | null {
    const condition = this.compileNumberCondition(rule);

    if (condition === null) {
      return null;
    }

    const ids = new Set(this.listTagNumberIds(rootKey, condition, index));

    return (event) =>
      [...event.allTagIds].some((id) => ids.has(id)) !== condition.negated;
  }

  /**
   * Whether the rule compares the hour or the duration in minutes with a number.
   */
  public isCalendarNumberRule(fieldId: string, operator: string): boolean {
    if (fieldId === CALENDAR_FIELD_IDS.durationMinutes) {
      return this.isNumberOperator(operator);
    }

    return (
      fieldId === CALENDAR_FIELD_IDS.hour &&
      Object.hasOwn(COMPARISONS, operator)
    );
  }

  /**
   * Whether the operator compares numbers: a comparison or a range.
   */
  public isNumberOperator(operator: string): boolean {
    return (
      Object.hasOwn(COMPARISONS, operator) || this.isRangeOperator(operator)
    );
  }

  /**
   * Whether the operator takes the two ends of a range.
   */
  public isRangeOperator(operator: string): boolean {
    return (
      operator === NUMBER_OPERATORS.between ||
      operator === NUMBER_OPERATORS.notBetween
    );
  }

  /**
   * The tags at or beneath a root whose name ends in a number meeting the condition.
   */
  public listTagNumberIds(
    rootKey: string,
    condition: NumberCondition,
    index: TagIndex,
  ): string[] {
    const rootId = index.idByKey.get(rootKey);

    if (rootId === undefined) {
      return [];
    }

    return [...index.nodes.values()]
      .filter((node) => {
        const number = this.readTagNumber(node.name);

        return (
          (index.primary.get(node.id)?.rootId === rootId ||
            index.ancestors.get(node.id)?.has(rootId) === true) &&
          number !== null &&
          condition.test(number)
        );
      })
      .map((node) => node.id);
  }
}
