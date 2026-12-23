import { Injectable } from "@nestjs/common";

import { NUMBER_OPERATORS } from "../../event-filter-rule.entities";
import {
  CALENDAR_FIELD_IDS,
  COMPARISONS,
} from "../event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import type { TagIndex } from "../../../tags/tags.types";
import type { EventFilterRule, NumberCondition } from "../../filtering.types";

/**
 * Reads the number comparisons a rule names, on an event's hour, its duration
 * and the number a tag's name ends in.
 */
@Injectable()
export class EventFilterNumbersService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterValuesService: EventFilterValuesService,
  ) {}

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
   * Reads a rule's operands and operator as a test of one number.
   */
  public compileNumberCondition(rule: EventFilterRule): null | NumberCondition {
    const { operator } = rule;
    const operands = this.isRangeOperator(operator)
      ? this.eventFilterValuesService.readNumberRange(rule.values)
      : this.eventFilterValuesService.readSingleNumber(rule.values);
    const negated =
      operator === NUMBER_OPERATORS.NEQ ||
      operator === NUMBER_OPERATORS.NOT_BETWEEN;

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
      operator === NUMBER_OPERATORS.BETWEEN ||
      operator === NUMBER_OPERATORS.NOT_BETWEEN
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
