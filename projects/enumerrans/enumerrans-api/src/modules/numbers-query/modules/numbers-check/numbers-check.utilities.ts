import {
  BUCKETS,
  childrenOf,
  FIELDS,
  isBelow,
  TAGS,
} from "@codebase/enumerrans-core";
import { ConditionOperator } from "@codebase/interface";
import { QUERY_SQL_OTHER } from "@codebase/persistence";

import { notFound } from "../../../requests/requests.utilities";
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

  const tag = TAGS.find(({ slug }) => slug === group);
  if (tag === undefined) throw notFound(group, "group");
  if (!tag.isGroupable) {
    throw new RangeError(`${group} cannot be grouped by.`);
  }
  checkBelow(group, [value]);
}

/** Refuses a level nothing groups by. @throws likewise. */
export function checkLevel(level: string): void {
  const isBucket = BUCKETS.some(({ slug }) => slug === level);
  const tag = TAGS.find(({ slug }) => slug === level);
  if (isBucket || tag?.isGroupable === true) return;

  if (tag !== undefined || FIELDS.some(({ slug }) => slug === level)) {
    throw new RangeError(`${level} cannot be grouped by.`);
  }
  throw notFound(level, "group");
}

// 🔏 Private Functions

/** Refuses a pick that is neither `other` nor a tag below the branch. */
function checkBelow(branch: string, values: readonly string[]): void {
  for (const value of values) {
    if (value !== QUERY_SQL_OTHER && !isBelow(value, branch)) {
      throw notFound(`${branch}/${value}`, "filter");
    }
  }
}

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

/** `IS` picks tags below a branch or buckets; `BETWEEN` ranges a field. */
function checkCondition({
  field,
  operator,
  values,
}: NonNullable<FilterTreeNode["condition"]>): void {
  if (operator === ConditionOperator.IS) {
    const bucket = BUCKETS.find(({ slug }) => slug === field);
    if (bucket !== undefined) {
      checkBuckets(bucket, values);

      return;
    }
    if (childrenOf(field).length > 0) {
      checkBelow(field, values);
      checkFilterable(field, values);

      return;
    }
  }
  const isField = FIELDS.some(({ slug }) => slug === field);
  if (operator === ConditionOperator.BETWEEN && isField) return;

  throw refusalOf(field, operator);
}

/** Refuses a filter's pick the catalog does not let be filtered by. */
function checkFilterable(branch: string, values: readonly string[]): void {
  for (const value of values) {
    const picked = value === QUERY_SQL_OTHER ? branch : value;
    const tag = TAGS.find(({ slug }) => slug === picked);

    if (tag !== undefined && !tag.isFilterable) {
      throw new RangeError(`${branch}/${value} cannot be filtered by.`);
    }
  }
}

/** The error for a condition no attribute takes. */
function refusalOf(field: string, operator: ConditionOperator): Error {
  const isKnown = [BUCKETS, FIELDS, TAGS].some((catalog) =>
    catalog.some(({ slug }) => slug === field),
  );
  if (!isKnown) return notFound(field, "attribute");

  const name = Object.entries(ConditionOperator)
    .filter(([, value]) => value === operator)
    .map(([key]) => key)
    .join("");

  return new RangeError(`${name} does not apply to ${field}.`);
}
