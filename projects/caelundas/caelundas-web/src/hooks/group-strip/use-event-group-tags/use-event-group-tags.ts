import { createElement } from "react";

import { TagLead } from "../../../components/events/tag-lead/tag-lead";
import { TAG_FIELD_PREFIX } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";

import type {
  EventGroupField,
  TagSummary,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { FacetValueFieldsFragment } from "../../../graphql/generated/operations";
import type { UseEventGroupTagsResult } from "./use-event-group-tags.types";

// 🧩 Hook

/**
 * Gives the tag helpers of a grouping: a tag's children, descendants and leaves, and what a facet says of its tags.
 */
export function useEventGroupTags(): UseEventGroupTagsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    listChildTags,
    listDescendantIds,
    listLeafIds,
    pluralize,
    summarizeTags,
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
function findCommonPath(rows: readonly FacetValueFieldsFragment[]): string[] {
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

/** Include a selected root alongside its selected descendants. */
function includeRoot(
  field: Pick<EventGroupField, "icon" | "id" | "label">,
  ids: readonly string[],
  summary: TagSummary,
): TagSummary {
  if (
    !field.id.startsWith(TAG_FIELD_PREFIX) ||
    !ids.includes(field.id.slice(TAG_FIELD_PREFIX.length))
  ) {
    return summary;
  }
  return {
    icon: summary.names.length <= 1 ? field.icon : summary.icon,
    label: [field.label, summary.label].filter(Boolean).join(", "),
    names: [field.label, ...summary.names],
  };
}

/**
 * What a facet says of several tags: parents by name, then leaves by name or count and plural.
 */
function labelRows(
  field: Pick<EventGroupField, "label" | "values">,
  rows: readonly FacetValueFieldsFragment[],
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
 * The ids of the tags directly beneath a tag, or beneath the root when none is given.
 */
function listChildTags(
  field: Pick<EventGroupField, "values">,
  parent?: null | string,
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
 * The ids of the tags beneath the tag at a path, each once; none for a path of no tag beneath.
 */
function listDescendantIds(
  values: readonly FacetValueFieldsFragment[],
  above: string,
): string[] {
  const found = new Set<string>();

  for (const value of values) {
    if (above === "" || value.path.startsWith(`${above} / `)) {
      found.add(value.id);
    }
  }

  return [...found];
}

/**
 * The ids of the tags with none beneath them, under the tag at a path or the root's own when none, each once.
 */
function listLeafIds(
  values: readonly FacetValueFieldsFragment[],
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
 * The depths and path prefixes of a parent's child rows; a tag under several parents has a row each.
 */
function listParentRows(
  values: readonly FacetValueFieldsFragment[],
  parent: null | string | undefined,
): { depth: number; prefix: string }[] {
  const rows = typeof parent === "string" ? [] : [{ depth: 0, prefix: "" }];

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
  values: readonly FacetValueFieldsFragment[],
  ids: readonly string[],
): FacetValueFieldsFragment[] {
  const shortest = new Map<string, FacetValueFieldsFragment>();
  const rows: FacetValueFieldsFragment[] = [];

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
 * A word in the plural: a consonant and y become ies, any other word takes an s.
 */
function pluralize(word: string): string {
  return /[b-df-hj-np-tv-z]y$/i.test(word)
    ? `${word.slice(0, -1)}ies`
    : `${word}s`;
}

/**
 * The rows split into leaves and the names of the parents picked; a parent beneath another picked is left to the tooltip.
 */
function splitRows(
  rows: readonly FacetValueFieldsFragment[],
  leafIds: ReadonlySet<string>,
): { leaves: FacetValueFieldsFragment[]; parents: string[] } {
  const leaves: FacetValueFieldsFragment[] = [];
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

/**
 * What a facet says of a level's tags: one name, or a count and the nearest shared parent's plural; names for its tooltip.
 */
function summarizeTags(
  field: Pick<EventGroupField, "icon" | "id" | "label" | "nodes" | "values">,
  ids: readonly string[],
): TagSummary {
  const rows = pickShortestRows(field.values, ids);
  const names = rows.map((row) => row.name);
  const [only] = rows;

  if (only !== undefined && rows.length === 1) {
    return includeRoot(field, ids, {
      icon: createElement(TagLead, {
        icon: only.icon ?? undefined,
        id: only.id,
        label: only.name,
      }),
      label: only.name,
      names,
    });
  }

  const above = findCommonPath(rows).join(" / ");
  const parent = field.values.find((value) => value.path === above);

  return includeRoot(field, ids, {
    icon:
      parent === undefined
        ? field.icon
        : field.nodes.find((node) => node.id === parent.id)?.icon,
    label: labelRows(field, rows),
    names,
  });
}
