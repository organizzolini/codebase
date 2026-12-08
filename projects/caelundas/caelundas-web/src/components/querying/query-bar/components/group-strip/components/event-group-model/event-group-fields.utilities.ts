import { createElement } from "react";

import { OPTION_DEPTH } from "../../../../../../controls/query-cascader/components/filter-cascader/filter-cascader.constants";
import { TagIcon } from "../../../../../../tags/tag-icon/tag-icon";
import { TagLead } from "../../../../../../tags/tag-lead/tag-lead";
import {
  createRootIcon,
  createTagOptions,
  describeRoot,
  listOfferedValues,
} from "../../../filter-strip/components/event-filter-model/event-filter-fields.utilities";
import { TAG_FIELD_PREFIX } from "../../../filter-strip/components/event-filter-model/event-filters.constants";

import { ALL_TAGS_FIELD } from "./event-group-fields.constants";
import { DERIVED_GROUPS } from "./event-groups.constants";

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
  FacetValueFieldsFragment,
} from "../../../../../../../graphql/generated/operations";
import type {
  DerivedGroupDefinition,
  EventGroupField,
  GroupNodeOption,
  ResolvedGroupLevel,
} from "./event-groups.types";

// 🌎 Public Functions

/**
 * The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each event.
 */
export function createEventGroupFields(
  facets: readonly FacetFieldsFragment[],
): EventGroupField[] {
  const tagFields: EventGroupField[] = [];
  const derivedFields: EventGroupField[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const facet of facets) {
    if (facet.isDerived) {
      const group = findDerivedGroup(facet.id);

      // A derived root the page has no period for is left out: it cannot label its groups.
      if (group !== undefined) {
        derivedFields.push({
          description: describeRoot(facet),
          edge: group.edge,
          icon: createElement(TagIcon, { name: facet.icon ?? group.icon }),
          id: facet.id,
          label: facet.name,
          levels: [],
          menuLabel: group.periodLabel,
          menus: toMenus(facet),
          nodes: [],
          options: [],
          values: [],
        });
      }

      continue;
    }

    const levels: string[][] = [];

    for (const value of facet.values) {
      const names = levels[value.depth - 1] ?? [];

      names.push(value.name);
      levels[value.depth - 1] = names;
    }

    tagFields.push({
      description: describeRoot(facet),
      icon: createRootIcon(facet),
      id: `${TAG_FIELD_PREFIX}${facet.id}`,
      label: facet.name,
      levels: levels.map((names) => [...new Set(names)]),
      menus: toMenus(facet),
      nodes: listGroupNodes(facet.values),
      options: createTagOptions(facet, listOfferedValues(facet.values)),
      values: facet.values,
    });
  }

  return [...tagFields, ...derivedFields];
}

/**
 * The grouping every view starts with when the link names none: the tag roots, then each depth of tags beneath them.
 */
export function getDefaultGrouping(
  fields: readonly EventGroupField[],
): readonly EventGroupLevelInput[] {
  const roots: string[] = [];
  // The tags at each depth beneath a root, across every root; depth 1 first.
  const beneath: string[][] = [];

  // Loops rather than filter callbacks keep the call stacks shallow.
  for (const field of fields) {
    if (field.id.startsWith(TAG_FIELD_PREFIX)) {
      roots.push(field.id.slice(TAG_FIELD_PREFIX.length));

      for (const option of field.options) {
        const depth = readOptionDepth(option.data);

        beneath[depth] = [...(beneath[depth] ?? []), option.value];
      }
    }
  }

  if (roots.length === 0) {
    return [];
  }

  const grouping: EventGroupLevelInput[] = [
    { field: ALL_TAGS_FIELD, tags: roots },
  ];

  for (const [index, tags] of beneath.entries()) {
    grouping.push({ depth: index + 1, field: ALL_TAGS_FIELD, tags });
  }

  return grouping;
}

/**
 * Keeps the levels that make sense: a field the data has, repeating only straight after itself one tag deeper.
 */
export function resolveEventGrouping(
  grouping: readonly EventGroupLevelInput[],
  fields: readonly EventGroupField[],
): EventGroupLevelInput[] {
  const resolved: EventGroupLevelInput[] = [];

  for (const level of grouping) {
    let next: ResolvedGroupLevel | undefined;

    // A loop rather than `find` keeps the call stack shallow.
    for (const field of fields) {
      if (field.id === level.field) {
        next = resolveLevel(level, field);
        break;
      }
    }

    if (next !== undefined && isAllowed(next, resolved)) {
      resolved.push(next.level);
    }
  }

  return resolved;
}

// 🔏 Private Functions

/**
 * The period the page labels a derived root by, or nothing for an id it has none for.
 */
function findDerivedGroup(id: string): DerivedGroupDefinition | undefined {
  // A loop rather than `find` keeps the call stack shallow.
  for (const group of DERIVED_GROUPS) {
    if (group.id === id) {
      return group;
    }
  }

  return undefined;
}

/**
 * Whether a level may follow those kept: not a repeat, and a field used before only straight after itself.
 */
function isAllowed(
  next: ResolvedGroupLevel,
  resolved: readonly EventGroupLevelInput[],
): boolean {
  let used = false;
  // Whether the run of the field ending the kept levels holds a level whose
  // tag the new one sits beneath, siblings included; another field ends a run.
  let refines = false;

  // One loop rather than helpers or callbacks, each of which would count as
  // one more frame.
  for (const kept of resolved) {
    if (kept.field !== next.level.field) {
      refines = false;
      continue;
    }

    used = true;

    if (kept.parent === next.level.parent) {
      return false;
    }

    refines ||= (kept.parent ?? null) === next.above;
  }

  return !used || refines;
}

/**
 * The tags with tags beneath them, from a root's tags in tree order, each with the note and icon to show.
 */
function listGroupNodes(
  values: readonly FacetValueFieldsFragment[],
): GroupNodeOption[] {
  const nodes: GroupNodeOption[] = [];
  // The last tag seen at each depth, which the next one deeper sits beneath.
  const above: string[] = [];

  for (const [index, value] of values.entries()) {
    above[value.depth] = value.id;

    if ((values[index + 1]?.depth ?? 0) > value.depth) {
      nodes.push({
        count: value.count,
        depth: value.depth,
        icon: createElement(TagLead, {
          icon: value.icon ?? undefined,
          id: value.id,
          label: value.name,
        }),
        id: value.id,
        name: value.name,
        ...(typeof value.note === "string" ? { note: value.note } : {}),
        parentId: above[value.depth - 1] ?? null,
        path: value.path,
      });
    }
  }

  return nodes;
}

/**
 * How deep an option sits beneath its root: none when its data names no depth.
 */
function readOptionDepth(data: unknown): number {
  return OPTION_DEPTH.safeParse(data).data?.depth ?? 0;
}

/**
 * Brings a level within its field: a derived field takes no parent, a tag field a parent it has.
 */
function resolveLevel(
  level: EventGroupLevelInput,
  field: EventGroupField,
): ResolvedGroupLevel | undefined {
  if (field.levels.length === 0 || level.parent === undefined) {
    return {
      above: undefined,
      level: {
        field: field.id,
        ...(level.tags === undefined || field.levels.length === 0
          ? {}
          : { tags: level.tags }),
      },
    };
  }

  // A loop rather than a callback, which would count as one more frame.
  for (const node of field.nodes) {
    if (node.id === level.parent) {
      return {
        above: node.parentId,
        level: { field: field.id, parent: level.parent },
      };
    }
  }

  return undefined;
}

/**
 * The menus a root's own flags offer it in.
 */
function toMenus(facet: FacetFieldsFragment): EventGroupField["menus"] {
  return {
    isFilterable: facet.isFilterable,
    isGroupable: facet.isGroupable,
    isSelectable: facet.isSelectable,
    isSortable: facet.isSortable,
  };
}
