import { ATTRIBUTES, BUCKETS, FIELDS } from "@codebase/enumerrans-core";
import { ConditionOperator } from "@codebase/interface";
import { QUERY_SQL_OTHER } from "@codebase/persistence";

import {
  CATEGORY_ATTRIBUTE_OPERATORS,
  NUMBER_ATTRIBUTE_OPERATORS,
  VALUE_SORT,
} from "../../../requests/requests.constants";
import {
  isKnown,
  isScale,
  notFound,
} from "../../../requests/requests.utilities";
import { boundsAt } from "../numbers-map/numbers-map.utilities";

import type { FilterTreeNode } from "../../../requests/requests.types";
import type { BucketDefinition } from "@codebase/enumerrans-core";

// 🌎 Public Functions

/**
 * Refuses a filter tree no statement answers, its first fault first.
 * @throws NOT_FOUND for an unknown slug, or RangeError for a bad condition.
 */
export function checkFilter(node: FilterTreeNode): void {
  const parts = node.and ?? node.or ?? (node.not ? [node.not] : undefined);
  if (parts) {
    for (const part of parts) checkFilter(part);
  } else if (node.condition) {
    checkCondition(node.condition);
  } else {
    throw new RangeError(
      "A filter node sets none of and, or, not or condition.",
    );
  }
}

/** Refuses a `group/filter` heading a path could not open. @throws likewise. */
export function checkHeading(heading: string): void {
  const [group = "", value = ""] = heading.split("/");

  const bucket = BUCKETS.find(({ slug }) => slug === group);
  if (bucket !== undefined) {
    checkBuckets(bucket, [value]);

    return;
  }

  const values = valuesOf(group);
  if (values === undefined) throw notGroupable(group);
  checkListed(group, [value], [...values, QUERY_SQL_OTHER]);
}

/** Refuses a level nothing groups by. @throws likewise. */
export function checkLevel(level: string): void {
  const isBucket = BUCKETS.some(({ slug }) => slug === level);
  if (!isBucket && valuesOf(level) === undefined) throw notGroupable(level);
}

/** Refuses a sort by anything but a number or a scale. @throws likewise. */
export function checkSort(field: string): void {
  if (field === VALUE_SORT || isScale(field)) return;
  if (FIELDS.some(({ slug }) => slug === field)) return;

  throw isKnown(field)
    ? new RangeError(`${field} cannot be sorted by.`)
    : notFound(field, "field");
}

// 🔏 Private Functions

/** Refuses a pick no bucket of the set starts at. */
function checkBuckets(
  bucket: BucketDefinition,
  values: readonly string[],
): void {
  for (const value of values) {
    // The database takes no null byte, so no bucket starts with one.
    if (value.includes("\0")) {
      throw notFound(`${bucket.slug}/${value}`, "filter");
    }
    if (value !== QUERY_SQL_OTHER) boundsAt(bucket, value);
  }
}

/** `IS` picks values or buckets; a number attribute compares. */
function checkCondition({
  field,
  operator,
  values,
}: NonNullable<FilterTreeNode["condition"]>): void {
  const bucket = BUCKETS.find(({ slug }) => slug === field);
  if (bucket !== undefined && operator === ConditionOperator.IS) {
    checkBuckets(bucket, values);

    return;
  }

  const listed = valuesOf(field);
  if (listed !== undefined && CATEGORY_ATTRIBUTE_OPERATORS.includes(operator)) {
    const other = operator === ConditionOperator.IS ? [QUERY_SQL_OTHER] : [];
    checkListed(field, values, [...listed, ...other]);

    return;
  }

  const isNumber = ATTRIBUTES.some(
    (attribute) => attribute.slug === field && "field" in attribute,
  );
  if (isNumber && NUMBER_ATTRIBUTE_OPERATORS.includes(operator)) {
    checkNumbers(values);

    return;
  }

  throw refusalOf(field, operator);
}

/** Refuses a pick the attribute does not list. @throws likewise. */
function checkListed(
  attribute: string,
  values: readonly string[],
  listed: readonly string[],
): void {
  for (const value of values) {
    if (listed.includes(value)) continue;
    // `other` is known too: only `IS` and a heading list it.
    if (value === QUERY_SQL_OTHER || isKnown(value)) {
      throw new RangeError(`${value} is not a value of ${attribute}.`);
    }
    throw notFound(`${attribute}/${value}`, "filter");
  }
}

/** Refuses text that is no decimal; an empty one is a range's open side. */
function checkNumbers(values: readonly string[]): void {
  for (const value of values) {
    if (value !== "" && !/^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/u.test(value)) {
      throw new RangeError(`${value} is not a number.`);
    }
  }
}

/** The error for a slug nothing groups by. */
function notGroupable(slug: string): Error {
  return isKnown(slug)
    ? new RangeError(`${slug} cannot be grouped by.`)
    : notFound(slug, "group");
}

/** The error for a condition no attribute takes. */
function refusalOf(field: string, operator: ConditionOperator): Error {
  if (!isKnown(field)) return notFound(field, "attribute");

  const name = Object.entries(ConditionOperator)
    .filter(([, value]) => value === operator)
    .map(([key]) => key)
    .join("");

  return new RangeError(`${name} does not apply to ${field}.`);
}

/** The values an attribute lists, or undefined when it lists none. */
function valuesOf(slug: string): readonly string[] | undefined {
  const attribute = ATTRIBUTES.find((candidate) => candidate.slug === slug);

  return attribute !== undefined && "values" in attribute
    ? attribute.values
    : undefined;
}
