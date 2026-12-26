import { Injectable } from "@nestjs/common";

import { ATTRIBUTES, BUCKETS, FIELDS } from "@codebase/enumerrans-core";
import { ConditionOperator } from "@codebase/interface";
import { QUERY_SQL_OTHER } from "@codebase/persistence";

import {
  CATEGORY_ATTRIBUTE_OPERATORS,
  COUNT_SORT,
  NUMBER_ATTRIBUTE_OPERATORS,
  SCALES,
  VALUE_SORT,
} from "../../../requests/requests.constants";
import { RequestsService } from "../../../requests/requests.service";
import { NumbersMapService } from "../numbers-map/numbers-map.service";

import type {
  FilterTreeNode,
  NumbersQueryRequest,
  NumbersSorting,
} from "../../../requests/requests.types";
import type { BucketDefinition } from "@codebase/enumerrans-core";

/**
 * Refuses a query before it is compiled, every slug it names checked, so the
 * error is the reader's first fault at every level.
 */
@Injectable()
export class NumbersCheckService {
  // 🏗 Dependency Injection

  constructor(
    private readonly numbersMapService: NumbersMapService,
    private readonly requestsService: RequestsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Refuses a pick no bucket of the set starts at. */
  private checkBuckets(
    bucket: BucketDefinition,
    values: readonly string[],
  ): void {
    for (const value of values) {
      // The database takes no null byte, so no bucket starts with one.
      if (value.includes("\0")) {
        throw this.requestsService.notFound(
          `${bucket.slug}/${value}`,
          "filter",
        );
      }
      if (value !== QUERY_SQL_OTHER)
        this.numbersMapService.boundsAt(bucket, value);
    }
  }

  /** `IS` picks values or buckets; a number attribute compares. */
  private checkCondition({
    field,
    operator,
    values,
  }: NonNullable<FilterTreeNode["condition"]>): void {
    const bucket = BUCKETS.find(({ slug }) => slug === field);
    if (bucket !== undefined && operator === ConditionOperator.IS) {
      this.checkBuckets(bucket, values);

      return;
    }

    const listed = this.valuesOf(field);
    if (
      listed !== undefined &&
      CATEGORY_ATTRIBUTE_OPERATORS.includes(operator)
    ) {
      const other = operator === ConditionOperator.IS ? [QUERY_SQL_OTHER] : [];
      this.checkListed(field, values, [...listed, ...other]);

      return;
    }

    const isNumber = ATTRIBUTES.some(
      (attribute) => attribute.slug === field && "field" in attribute,
    );
    if (isNumber && NUMBER_ATTRIBUTE_OPERATORS.includes(operator)) {
      this.checkNumbers(values);

      return;
    }

    throw this.refusalOf(field, operator);
  }

  /** Refuses a pick the attribute does not list, NOT_FOUND when unknown. */
  private checkListed(
    attribute: string,
    values: readonly string[],
    listed: readonly string[],
  ): void {
    for (const value of values) {
      if (listed.includes(value)) continue;
      // `other` is known too: only `IS` and a heading list it.
      if (value === QUERY_SQL_OTHER || this.requestsService.isKnown(value)) {
        throw new RangeError(`${value} is not a value of ${attribute}.`);
      }
      throw this.requestsService.notFound(`${attribute}/${value}`, "filter");
    }
  }

  /** Refuses text that is no decimal; an empty one is a range's open side. */
  private checkNumbers(values: readonly string[]): void {
    for (const value of values) {
      if (value !== "" && !/^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/u.test(value)) {
        throw new RangeError(`${value} is not a number.`);
      }
    }
  }

  /** Refuses a sort by anything but a number or a scale, NOT_FOUND when unknown. */
  private checkSort(field: string): void {
    if (field === VALUE_SORT || SCALES.has(field)) return;
    if (FIELDS.some(({ slug }) => slug === field)) return;

    throw this.requestsService.isKnown(field)
      ? new RangeError(`${field} cannot be sorted by.`)
      : this.requestsService.notFound(field, "field");
  }

  /** The error for a slug nothing groups by. */
  private notGroupable(slug: string): Error {
    return this.requestsService.isKnown(slug)
      ? new RangeError(`${slug} cannot be grouped by.`)
      : this.requestsService.notFound(slug, "group");
  }

  /** The error for a condition no attribute takes. */
  private refusalOf(field: string, operator: ConditionOperator): Error {
    if (!this.requestsService.isKnown(field))
      return this.requestsService.notFound(field, "attribute");

    const name = Object.entries(ConditionOperator)
      .filter(([, value]) => value === operator)
      .map(([key]) => key)
      .join("");

    return new RangeError(`${name} does not apply to ${field}.`);
  }

  /**
   * The count level and the number level of a sorting.
   * @throws RangeError for two of either, or NOT_FOUND for an unknown field.
   */
  private sortsOf(sorting: readonly NumbersSorting[]): {
    count: NumbersSorting | undefined;
    number: NumbersSorting | undefined;
  } {
    const counts = sorting.filter(({ field }) => field === COUNT_SORT);
    const others = sorting.filter(({ field }) => field !== COUNT_SORT);

    if (counts.length > 1 || others.length > 1) {
      throw new RangeError(
        "A sorting takes at most one count level and one field level.",
      );
    }

    // A level ignores the number sort, but still refuses a bad one.
    const [number] = others;
    if (number !== undefined) this.checkSort(number.field);

    return { count: counts[0], number };
  }

  /** The values an attribute lists, or undefined when it lists none. */
  private valuesOf(slug: string): readonly string[] | undefined {
    const attribute = ATTRIBUTES.find((candidate) => candidate.slug === slug);

    return attribute !== undefined && "values" in attribute
      ? attribute.values
      : undefined;
  }

  // 🌎 Public Methods

  /**
   * The sorting's levels, once the whole query is one the statements answer.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad query.
   */
  public check({
    chosenHeadings = [],
    filter,
    levels = [],
    metrics = [],
    path = [],
    sorting = [],
  }: NumbersQueryRequest): ReturnType<NumbersCheckService["sortsOf"]> {
    if (filter !== undefined) this.checkFilter(filter);
    for (const heading of path) this.checkHeading(heading);
    for (const level of levels) this.checkLevel(level);
    // A chosen heading is one a path could open, so the same rules refuse it.
    for (const heading of chosenHeadings) this.checkHeading(heading);
    this.requestsService.metricsOf(metrics);

    return this.sortsOf(sorting);
  }

  /**
   * Refuses a filter tree no statement answers, its first fault first.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad condition.
   */
  public checkFilter(node: FilterTreeNode): void {
    const parts = node.and ?? node.or ?? (node.not ? [node.not] : undefined);
    if (parts) {
      for (const part of parts) this.checkFilter(part);
    } else if (node.condition) {
      this.checkCondition(node.condition);
    } else {
      throw new RangeError(
        "A filter node sets none of and, or, not or condition.",
      );
    }
  }

  /** Refuses a `group/filter` heading no path opens, NOT_FOUND when unknown. */
  public checkHeading(heading: string): void {
    const [group = "", value = ""] = heading.split("/");

    const bucket = BUCKETS.find(({ slug }) => slug === group);
    if (bucket !== undefined) {
      this.checkBuckets(bucket, [value]);

      return;
    }

    const values = this.valuesOf(group);
    if (values === undefined) throw this.notGroupable(group);
    this.checkListed(group, [value], [...values, QUERY_SQL_OTHER]);
  }

  /** Refuses a level nothing groups by, NOT_FOUND when unknown. */
  public checkLevel(level: string): void {
    const isBucket = BUCKETS.some(({ slug }) => slug === level);
    if (!isBucket && this.valuesOf(level) === undefined)
      throw this.notGroupable(level);
  }
}
