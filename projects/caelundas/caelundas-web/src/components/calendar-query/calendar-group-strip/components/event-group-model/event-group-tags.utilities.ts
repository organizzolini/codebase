import { createElement } from "react";

import { TagLead } from "../../../../calendar-events/tag-lead/tag-lead";

import type { EventFacetValue } from "../../../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupField, TagSummary } from "./event-groups.types";

// 🌎 Public Functions

/**
 * The ids of the tags directly beneath a tag, or beneath the root when none is given, which a level of that parent groups by.
 */
export function listChildTags(
  field: Pick<EventGroupField, "values">,
  parent?: string,
): string[] {
  const children: string[] = [];
  const above = listParentRows(field.values, parent);

  for (const value of field.values) {
    for (const row of above) {
      if (
        value.depth === row.depth + 1 &&
        value.path.startsWith(row.prefix) &&
        !children.includes(value.id)
      ) {
        children.push(value.id);
      }
    }
  }

  return children;
}

/**
 * The ids of the tags with none beneath them, under the tag at a path or the root's own when none, each once.
 */
export function listLeafIds(
  values: readonly EventFacetValue[],
  above: string,
): string[] {
  const leaves = new Set<string>();

  for (const [index, value] of values.entries()) {
    if (
      (values[index + 1]?.depth ?? 0) <= value.depth &&
      (above === "" || value.path.startsWith(`${above} / `))
    ) {
      leaves.add(value.id);
    }
  }

  return [...leaves];
}

/**
 * A word in the plural: a consonant and y become ies, any other word takes an s.
 */
export function pluralize(word: string): string {
  return /[b-df-hj-np-tv-z]y$/i.test(word)
    ? `${word.slice(0, -1)}ies`
    : `${word}s`;
}

/**
 * What a chip says of a level's tags: one tag by its own name, several by the count and the plural of the nearest tag above all of them, found through each tag's shortest path, or the root's own name when none is; the names, in tree order, for its tooltip.
 */
export function summarizeTags(
  field: Pick<EventGroupField, "icon" | "label" | "nodes" | "values">,
  ids: readonly string[],
): TagSummary {
  const rows = pickShortestRows(field.values, ids);
  const names = rows.map((row) => row.name);
  const [only] = rows;

  if (only !== undefined && rows.length === 1) {
    return {
      icon: createElement(TagLead, {
        icon: only.icon ?? undefined,
        id: only.id,
        label: only.name,
      }),
      label: only.name,
      names,
    };
  }

  const above = findCommonPath(rows).join(" / ");
  const parent = field.values.find((value) => value.path === above);

  return {
    icon:
      parent === undefined
        ? field.icon
        : field.nodes.find((node) => node.id === parent.id)?.icon,
    label: labelRows(field, rows),
    names,
  };
}

// 🔏 Private Functions

/**
 * Writes how many leaves are picked: "N" when every leaf beneath their nearest shared tag is, else "N of M".
 */
function countTags(picked: number, beneath: number): string {
  return beneath > picked
    ? `${String(picked)} of ${String(beneath)}`
    : String(picked);
}

/**
 * The names the paths of the rows all begin with, from beneath the root.
 */
function findCommonPath(rows: readonly EventFacetValue[]): string[] {
  const [first, ...rest] = rows;
  const common = first === undefined ? [] : first.path.split(" / ");

  for (const row of rest) {
    const names = row.path.split(" / ");
    let shared = 0;

    while (
      shared < common.length &&
      shared < names.length &&
      common[shared] === names[shared]
    ) {
      shared += 1;
    }

    common.length = shared;
  }

  return common;
}

/**
 * What a chip says of several tags: the parents picked by name, then the leaves picked, one by its name or several by their count and the plural of the nearest tag above them, counting leaves only.
 */
function labelRows(
  field: Pick<EventGroupField, "label" | "values">,
  rows: readonly EventFacetValue[],
): string {
  const { leaves, parents } = splitRows(
    rows,
    new Set(listLeafIds(field.values, "")),
  );
  const [only] = leaves;

  if (only === undefined) {
    return parents.join(", ");
  }

  if (leaves.length === 1) {
    return [...parents, only.name].join(", ");
  }

  const above = findCommonPath(leaves).join(" / ");
  const parent = field.values.find((value) => value.path === above);
  const count = countTags(
    leaves.length,
    listLeafIds(field.values, above).length,
  );

  return [
    ...parents,
    `${count} ${pluralize(parent?.name ?? field.label)}`,
  ].join(", ");
}

/**
 * The depths and path prefixes of the rows a parent's children sit beneath, the root's being none; a tag under several parents has a row each.
 */
function listParentRows(
  values: readonly EventFacetValue[],
  parent: string | undefined,
): { depth: number; prefix: string }[] {
  const rows = parent === undefined ? [{ depth: 0, prefix: "" }] : [];

  for (const value of values) {
    if (value.id === parent) {
      rows.push({ depth: value.depth, prefix: `${value.path} / ` });
    }
  }

  return rows;
}

/**
 * The row of each tag asked for, in tree order, a tag under several parents by its shortest path.
 */
function pickShortestRows(
  values: readonly EventFacetValue[],
  ids: readonly string[],
): EventFacetValue[] {
  const shortest = new Map<string, EventFacetValue>();
  const rows: EventFacetValue[] = [];

  for (const value of values) {
    const best = shortest.get(value.id);

    if (ids.includes(value.id) && (best?.depth ?? Infinity) > value.depth) {
      shortest.set(value.id, value);
    }
  }

  for (const value of values) {
    if (shortest.get(value.id) === value) {
      rows.push(value);
    }
  }

  return rows;
}

/**
 * The rows split into leaves and the names of the parents picked; a parent beneath another picked is left to the tooltip.
 */
function splitRows(
  rows: readonly EventFacetValue[],
  leafIds: ReadonlySet<string>,
): { leaves: EventFacetValue[]; parents: string[] } {
  const leaves: EventFacetValue[] = [];
  const parents: string[] = [];

  for (const row of rows) {
    if (leafIds.has(row.id)) {
      leaves.push(row);
      continue;
    }

    let covered = false;

    for (const other of rows) {
      covered ||= other !== row && row.path.startsWith(`${other.path} / `);
    }

    if (!covered) {
      parents.push(row.name);
    }
  }

  return { leaves, parents };
}
