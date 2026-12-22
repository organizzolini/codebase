import { Injectable } from "@nestjs/common";

import { NUMBER_OPERATORS } from "../../event-filter-rule.entities";
import {
  CALENDAR_FIELD_IDS,
  COMPARISONS,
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

  constructor(
    private readonly eventFilterValuesService: EventFilterValuesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a tag sits beneath the root, by primary path or ancestry. */
  private isBeneath(
    index: TagIndex,
    id: string,
    rootId: string | undefined,
  ): boolean {
    return (
      rootId !== undefined &&
      (index.primary.get(id)?.rootId === rootId ||
        index.ancestors.get(id)?.has(rootId) === true)
    );
  }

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

    const read = (event: EventRecord): null | number =>
      fieldId === CALENDAR_FIELD_IDS.hour
        ? event.startLocalHour
        : event.durationMinutes;

    // An open edge has no hour or duration to test, so the rule never keeps it.
    return (event) => {
      const value = read(event);

      return value !== null && condition.test(value) !== condition.negated;
    };
  }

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
        test: (value) => value >= first && value <= second,
      };
    }

    const compare = Object.hasOwn(COMPARISONS, operator)
      ? COMPARISONS[operator]
      : undefined;

    return compare === undefined
      ? null
      : { negated, test: (value) => compare(value, first) };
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

    const rootId = index.idByKey.get(rootKey);

    return (event) => {
      let found = false;

      for (const id of event.allTagIds) {
        const number = this.readTagNumber(index.nodes.get(id)?.name);

        if (
          this.isBeneath(index, id, rootId) &&
          number !== null &&
          condition.test(number)
        ) {
          found = true;
          break;
        }
      }

      return found !== condition.negated;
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
}
