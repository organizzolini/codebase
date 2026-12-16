import { Eye } from "lucide-react";
import { createElement } from "react";

import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { TAG_FIELD_PREFIX } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { toEventFilterInput } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { toUrlSorts } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas";
import {
  CUSTOM_ID,
  CUSTOM_VIEW_ICON,
  OPENING_VIEW_ID,
  SEARCH_PLACEHOLDER,
  TITLE,
  VIEWS,
} from "../../../components/querying/query-bar/components/view-strip/view-strip.constants";
import { TagIcon } from "../../../components/tags/tag-icon/tag-icon";
import { useFilterQuery } from "../../query/use-filter-query/use-filter-query";
import { useGroupQuery } from "../../query/use-group-query/use-group-query";
import { useSortQuery } from "../../query/use-sort-query/use-sort-query";
import { useViewQuery } from "../../query/use-view-query/use-view-query";

import {
  getViewSelection,
  listPickedTagIds,
  toViewFilter,
} from "./use-view-strip.utilities";

import type { QueryMenuModel } from "../../../components/controls/query-strip/query-strip.types";
import type {
  EventFilterNode,
  EventFilterQuery,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { UrlSort } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  ViewChoice,
  ViewDefinition,
  ViewLevelReference,
  ViewMatch,
  ViewSelection,
  ViewTagsReference,
} from "../../../components/querying/query-bar/components/view-strip/view-strip.types";
import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
  FacetValueFieldsFragment,
} from "../../../graphql/generated/operations";
import type {
  UseViewStripProperties,
  UseViewStripResult,
} from "./use-view-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Resolves the views the facets offer, names the one the link matches, else Custom, and writes a view picked to the link.
 */
export function useViewStrip(
  properties: Readonly<UseViewStripProperties>,
): UseViewStripResult {
  const { effectiveFilter = EMPTY_EVENT_FILTER, facets } = properties;

  // 🪝 Hooks
  const { opening, views } = resolveViews(facets);
  const { isDefault: isDefaultFilter, value: filter } = useFilterQuery({
    effectiveFilter,
  });
  const { isDefault: isDefaultSort, value: sort } = useSortQuery();
  const { isDefault, value: grouping } = useGroupQuery(facets, {
    effectiveFilter,
  });
  // A link with no filter, group or sort opens on this view, once the data has it.
  const { onChange: handleViewSelect } = useViewQuery(opening);

  // 🏗 Setup
  const activeId = findActiveViewId(
    views,
    toLinkedSelection({
      effectiveFilter,
      filter: isDefaultFilter ? undefined : filter,
      grouping,
      isDefaultGrouping: isDefault,
      sort: isDefaultSort ? undefined : sort,
    }),
  );
  const { active, activeIcon, items, value } = deriveViewStrip(views, activeId);

  // 💪 Handlers
  const menu: QueryMenuModel = {
    cascade: false,
    items,
    multiple: false,
    onValueChange: ([picked]) => {
      const selection = getViewSelection(views, picked);

      if (selection !== undefined) {
        handleViewSelect({ ...selection, filter: selection.filter });
      }
    },
    placeholder: SEARCH_PLACEHOLDER,
    value,
  };
  const label = active ?? "Custom";

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    closeOnPick: true,
    facets: [
      {
        icon: createElement(TagIcon, { name: activeIcon }),
        key: "view",
        label,
        menu,
      },
    ],
    hint: undefined,
    icon: Eye,
    menu,
    names: [label],
    title: TITLE,
  };
}

// 🔏 Private Functions

// Loops rather than find or map callbacks keep the call stacks shallow.

/** What the strip draws: the list's items, the view `activeId` names (Custom for none) with its icon, and the one ticked. */
function deriveViewStrip(
  views: readonly ViewMatch[],
  activeId: string,
): {
  active: string | undefined;
  activeIcon: string;
  items: CascaderNode[];
  value: string[];
} {
  const items: CascaderNode[] = [];
  let active = activeId === CUSTOM_ID ? "Custom" : undefined;
  let activeIcon = CUSTOM_VIEW_ICON;
  let value: string[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const choice of listViewChoices(views)) {
    items.push({
      description: choice.description,
      icon: createElement(TagIcon, { name: choice.icon }),
      label: choice.label,
      value: choice.id,
    });

    if (choice.id === activeId) {
      active = choice.label;
      activeIcon = choice.icon;
      value = [activeId];
    }
  }

  return { active, activeIcon, items, value };
}

/** The id of the view the link's filter, group and sort match, or custom; the API input, not ids, decides whether trees filter alike. */
function findActiveViewId(
  views: readonly ViewMatch[],
  current: Readonly<ViewSelection>,
): string {
  const keys: string[] = [];

  // Each selection is written one way whatever the order of its keys, so two compare; an absent key writes as null.
  for (const selection of [current, ...views]) {
    const group: unknown[] = [];
    const sort: unknown[] = [];

    for (const level of selection.group ?? []) {
      group.push([level.field, level.parent, level.depth, level.tags]);
    }

    for (const one of selection.sort ?? []) {
      sort.push([one.key, one.direction, one.tag, one.metric]);
    }

    keys.push(
      JSON.stringify([toEventFilterInput(selection.filter), group, sort]),
    );
  }

  const [key = "", ...viewKeys] = keys;
  const found = views[viewKeys.indexOf(key)];

  return found === undefined ? CUSTOM_ID : found.id;
}

/** The facet of the root with this name, if the data has it. */
function findRoot(
  facets: readonly FacetFieldsFragment[],
  name: string,
): FacetFieldsFragment | undefined {
  for (const facet of facets) {
    if (facet.name === name) {
      return facet;
    }
  }

  return undefined;
}

/** The tag of a root at a path beneath it, if the data has it. */
function findTag(
  facet: Readonly<FacetFieldsFragment>,
  path: string,
): FacetValueFieldsFragment | undefined {
  for (const value of facet.values) {
    if (value.path === path) {
      return value;
    }
  }

  return undefined;
}

/** The ids of the tags a root has at the paths, leaving out any it lacks. */
function listTagIds(
  facet: FacetFieldsFragment,
  paths: readonly string[],
): string[] {
  const ids: string[] = [];

  // The lookup is inline, as one more call here would make the stack too deep.
  for (const path of paths) {
    for (const value of facet.values) {
      if (value.path === path) {
        ids.push(value.id);
        break;
      }
    }
  }

  return ids;
}

/** What can be picked: the views the data has the tags for. */
function listViewChoices(views: readonly ViewMatch[]): ViewChoice[] {
  return views.map((view) => ({
    description: view.description,
    icon: view.icon,
    id: view.id,
    label: view.name,
  }));
}

/** The group levels a definition resolves to; none for the default grouping. */
function resolveGroup(
  definition: Readonly<ViewDefinition>,
  facets: readonly FacetFieldsFragment[],
): EventGroupLevelInput[] | undefined {
  const group: EventGroupLevelInput[] = [];

  for (const reference of definition.group) {
    // A level that picks tags is left out when the data has none of them.
    if (reference.paths !== undefined) {
      const picked = resolvePickedTags(reference, facets);

      if (picked !== undefined) {
        group.push(picked);
      }

      continue;
    }

    const found = resolveReference(reference, facets);

    if (found !== undefined) {
      group.push(
        found.tag === undefined
          ? { field: found.field }
          : { field: found.field, parent: found.tag },
      );
    }
  }

  return group.length === 0 ? undefined : group;
}

/** The nodes leaving out a definition's omitted tags, per root. */
function resolveOmissions(
  definition: Readonly<ViewDefinition>,
  facets: readonly FacetFieldsFragment[],
): EventFilterNode[] {
  const nodes: EventFilterNode[] = [];

  for (const reference of definition.omit ?? []) {
    const facet = findRoot(facets, reference.root);
    const ids = facet === undefined ? [] : listTagIds(facet, reference.paths);

    if (facet !== undefined && ids.length > 0) {
      const id = `view-${definition.id}-omit-${String(nodes.length)}`;
      nodes.push(toTagRule(id, facet, { ids, operator: "is_none_of" }));
    }
  }

  return nodes;
}

/** The level of one group for each tag a reference picks by paths, when the data has any of them. */
function resolvePickedTags(
  reference: Readonly<ViewLevelReference>,
  facets: readonly FacetFieldsFragment[],
): EventGroupLevelInput | undefined {
  const facet = findRoot(facets, reference.root);
  const tags =
    facet === undefined ? [] : listPickedTagIds(facet.values, reference);

  return facet === undefined || tags.length === 0
    ? undefined
    : { field: `${TAG_FIELD_PREFIX}${facet.id}`, tags };
}

/** What a level or sort reference names: its root's field id and the tag id of its path, when it has one. */
function resolveReference(
  reference: Readonly<ViewLevelReference>,
  facets: readonly FacetFieldsFragment[],
): undefined | { field: string; tag?: string } {
  const facet = findRoot(facets, reference.root);

  if (facet === undefined) {
    return undefined;
  }

  const field = `${TAG_FIELD_PREFIX}${facet.id}`;

  if (reference.path === undefined) {
    return { field };
  }

  const tag = findTag(facet, reference.path);

  return tag === undefined ? undefined : { field, tag: tag.id };
}

/**
 * The node a root's tags resolve to: paths as "or" rules, exceptions in an "and"; none when no path is in the data.
 */
function resolveReferenceNode(
  id: string,
  facet: FacetFieldsFragment,
  reference: Readonly<ViewTagsReference>,
): EventFilterNode | undefined {
  const picks: EventFilterNode[] = [];

  for (const path of reference.paths) {
    const ids = listTagIds(facet, [path]);

    if (ids.length > 0) {
      picks.push(
        toTagRule(`${id}-${String(picks.length)}`, facet, {
          ids,
          operator: "is_any_of",
        }),
      );
    }
  }

  const [first] = picks;

  if (first === undefined) {
    return undefined;
  }

  const kept: EventFilterNode =
    picks.length === 1
      ? first
      : { combinator: "or", id: `${id}-or`, rules: picks, type: "group" };
  const excluded = listTagIds(facet, reference.except ?? []);

  return excluded.length === 0
    ? kept
    : {
        combinator: "and",
        id: `${id}-and`,
        rules: [
          kept,
          toTagRule(`${id}-except`, facet, {
            ids: excluded,
            operator: "is_none_of",
          }),
        ],
        type: "group",
      };
}

/** The filter nodes the definition's tags resolve to, one for each root that has some. */
function resolveRules(
  definition: Readonly<ViewDefinition>,
  facets: readonly FacetFieldsFragment[],
): EventFilterNode[] {
  const nodes: EventFilterNode[] = [];

  for (const reference of definition.filter) {
    const facet = findRoot(facets, reference.root);
    const node =
      facet === undefined
        ? undefined
        : resolveReferenceNode(
            `view-${definition.id}-${String(nodes.length)}`,
            facet,
            reference,
          );

    if (node !== undefined) {
      nodes.push(node);
    }
  }

  return nodes;
}

/** The tag sorts a definition resolves to; none for the default sort. */
function resolveSort(
  definition: Readonly<ViewDefinition>,
  facets: readonly FacetFieldsFragment[],
): undefined | UrlSort[] {
  const sort: UrlSort[] = [];

  for (const reference of definition.sort) {
    const found = resolveReference(reference, facets);

    if (found !== undefined) {
      sort.push({
        direction: "asc",
        key: "tag",
        tag: found.tag ?? found.field,
      });
    }
  }

  return sort.length === 0 ? undefined : sort;
}

/** The views the data can show, in menu order, leaving out any whose tags it lacks, and the opening one among them. */
function resolveViews(facets: readonly FacetFieldsFragment[]): {
  opening: undefined | ViewMatch;
  views: ViewMatch[];
} {
  const views: ViewMatch[] = [];
  let opening: undefined | ViewMatch;

  for (const definition of VIEWS) {
    const rules = resolveRules(definition, facets);

    if (definition.filter.length === 0 || rules.length > 0) {
      const view: ViewMatch = {
        description: definition.description,
        filter: toViewFilter(
          definition.id,
          rules,
          resolveOmissions(definition, facets),
        ),
        group: resolveGroup(definition, facets),
        icon: definition.icon,
        id: definition.id,
        name: definition.name,
        sort: resolveSort(definition, facets),
      };

      views.push(view);
      opening = definition.id === OPENING_VIEW_ID ? view : opening;
    }
  }

  return { opening, views };
}

/** The link's filter, group and sort as a view writes them: the opening filter for none, no group for the default. */
function toLinkedSelection(
  link: Readonly<{
    effectiveFilter: EventFilterQuery;
    filter: EventFilterQuery | undefined;
    grouping: readonly EventGroupLevelInput[];
    isDefaultGrouping: boolean;
    sort: readonly QuerySortLevel[] | undefined;
  }>,
): ViewSelection {
  return {
    filter: link.filter ?? link.effectiveFilter,
    group: link.isDefaultGrouping ? undefined : [...link.grouping],
    sort: toUrlSorts(link.sort),
  };
}

/** One rule of a view over a tag root's tags. */
function toTagRule(
  id: string,
  facet: FacetFieldsFragment,
  pick: Readonly<{ ids: string[]; operator: "is_any_of" | "is_none_of" }>,
): EventFilterNode {
  return {
    id,
    operator: pick.operator,
    path: [`${TAG_FIELD_PREFIX}${facet.id}`],
    type: "rule",
    value: pick.ids,
  };
}
