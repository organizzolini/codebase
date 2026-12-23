import { FIELDS } from "@codebase/enumerrans-core";

import { FIELD_PROPERTY } from "../../ingest.constants";

import type { CatalogIds } from "../catalog-ingest/catalog-ingest.types";
import type { IngestedNumber } from "../numbers-ingest/numbers-ingest.types";
import type { FilterRow, GroupSpec } from "./filters-ingest.types";
import type { NumberEntity } from "@codebase/enumerrans-db";

// 🌎 Public Functions

/** The bucket a number falls in, or null when the group does not read it. */
export function bucketKey(
  group: GroupSpec,
  row: NumberEntity,
  width: number,
): null | number {
  if (group.kind === "number-range") {
    return Math.floor(round(Number(row.value) / width));
  }

  const field = group.field;
  if (field === undefined) return null;

  const raw = row[FIELD_PROPERTY[field]];
  if (raw === null || raw === undefined) return null;

  return group.kind === "field-value"
    ? Number(raw)
    : Math.floor(round(Number(raw) / width));
}

/** The filter of one bucket: its value, or its `[start, end)` range. */
export function bucketRow(options: {
  readonly group: GroupSpec;
  readonly groupId: string;
  readonly key: number;
  readonly members: readonly number[];
  readonly width: number;
}): FilterRow {
  const { group, groupId, key, members, width } = options;
  if (group.kind === "field-value") {
    return {
      end: null,
      groupId,
      isHeading: true,
      members,
      slug: String(key),
      start: null,
      tagId: null,
      value: key,
    };
  }

  const start = round(key * width);
  const end = round(start + width);
  // Numbers start at 1, so a number range's first bucket reads 1-9, not 0-9.
  const low = group.kind === "number-range" ? Math.max(start, 1) : start;
  const isFractional = FIELDS.some(
    (field) => field.slug === group.field && field.isFractional,
  );

  return {
    end,
    groupId,
    isHeading: true,
    members,
    slug: rangeSlug(low, end, { isFractional, width }),
    start,
    tagId: null,
    value: null,
  };
}

/** One filter per tag a tag group names, or per non-empty bucket. */
export function filterRowsOf(options: {
  readonly group: GroupSpec;
  readonly groupId: string;
  readonly ids: CatalogIds;
  readonly membersByTag: ReadonlyMap<string, readonly number[]>;
  readonly numbers: readonly IngestedNumber[];
}): FilterRow[] {
  const { group, groupId, ids, membersByTag, numbers } = options;
  if (group.kind === "tag") {
    return (group.tags ?? []).map((tag) => ({
      end: null,
      groupId,
      isHeading: !group.nestedTags?.includes(tag),
      members: membersByTag.get(tag) ?? [],
      slug: tag,
      start: null,
      tagId: ids.tags.get(tag) ?? null,
      value: null,
    }));
  }

  const width = group.width ?? 1;
  const buckets = new Map<number, number[]>();
  for (const { row } of numbers) {
    const key = bucketKey(group, row, width);
    if (key === null) continue;

    const list = buckets.get(key) ?? [];
    list.push(Number(row.value));
    buckets.set(key, list);
  }

  return [...buckets].map(([key, members]) =>
    bucketRow({ group, groupId, key, members, width }),
  );
}

/** Each tag's numbers, from the tags every number carries. */
export function membersByTagOf(
  numbers: readonly IngestedNumber[],
): Map<string, number[]> {
  const membersByTag = new Map<string, number[]>();
  for (const { row, tags } of numbers) {
    for (const tag of tags) {
      const list = membersByTag.get(tag) ?? [];
      list.push(Number(row.value));
      membersByTag.set(tag, list);
    }
  }

  return membersByTag;
}

// 🔏 Private Functions

/** The range slug: `1000-1099` for whole numbers, else its start, dots as dashes. */
function rangeSlug(
  start: number,
  end: number,
  range: { readonly isFractional: boolean; readonly width: number },
): string {
  const { isFractional, width } = range;
  if (!isFractional && Number.isInteger(width)) return `${start}-${end - 1}`;

  const decimals = String(width).replace(/^\d*\.?/, "").length;
  return start.toFixed(decimals).replace(".", "-");
}

/** Rounds to nine decimals, so a float edge like 0.30000000000000004 is 0.3. */
function round(value: number): number {
  return Math.round(value * 1e9) / 1e9;
}
