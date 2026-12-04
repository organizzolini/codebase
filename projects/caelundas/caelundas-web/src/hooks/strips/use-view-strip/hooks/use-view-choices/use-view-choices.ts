import { useMemo } from "react";

import { EMPTY_EVENT_FILTER } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-tree.constants";
import { VIEWS } from "../../../../../components/calendar-query/calendar-view-strip/calendar-view-strip.constants";
import { useViewPicks } from "../use-view-picks/use-view-picks";

import type { EventFacet } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupLevel } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type {
  ViewChoice,
  ViewDefinition,
  ViewResolved,
} from "../../../../../components/calendar-query/calendar-view-strip/calendar-view-strip.types";
import type { UseViewChoicesResult } from "./use-view-choices.types";

// 🧩 Hook

/**
 * Holds resolveGroup, resolveSort, resolveViews, listViewChoices.
 */
export function useViewChoices(): UseViewChoicesResult {
  // 🪝 Hooks
  const { resolvePickedTags } = useViewPicks();

  const { resolveReference } = useViewPicks();

  const { resolveRules } = useViewPicks();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The group levels a definition resolves to; none for the default grouping.
     */
    const resolveGroup = (
      definition: Readonly<ViewDefinition>,
      facets: readonly EventFacet[],
    ): EventGroupLevel[] | undefined => {
      const group: EventGroupLevel[] = [];

      for (const reference of definition.group) {
        const picked = resolvePickedTags(reference, facets);

        if (picked !== undefined) {
          group.push(picked);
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
    };
    /**
     * The tag sorts a definition resolves to; none for the default sort.
     */
    const resolveSort = (
      definition: Readonly<ViewDefinition>,
      facets: readonly EventFacet[],
    ): GroupSort[] | undefined => {
      const sort: GroupSort[] = [];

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
    };
    /** The views the data can show, in menu order. */
    const resolveViews = (facets: readonly EventFacet[]): ViewResolved[] => {
      const views: ViewResolved[] = [];

      for (const definition of VIEWS) {
        const rules = resolveRules(definition, facets);

        if (definition.filter.length === 0 || rules.length > 0) {
          views.push({
            description: definition.description,
            filter:
              rules.length === 0
                ? EMPTY_EVENT_FILTER
                : {
                    combinator: rules.length > 1 ? "or" : "and",
                    id: `view-${definition.id}`,
                    rules,
                    type: "group",
                  },
            group: resolveGroup(definition, facets),
            icon: definition.icon,
            id: definition.id,
            name: definition.name,
            sort: resolveSort(definition, facets),
          });
        }
      }

      return views;
    };
    /**
     * What can be picked: the views the data has the tags for.
     */
    const listViewChoices = (views: readonly ViewResolved[]): ViewChoice[] => {
      return views.map((view) => ({
        description: view.description,
        icon: view.icon,
        id: view.id,
        label: view.name,
      }));
    };

    return { listViewChoices, resolveViews };
  }, [resolvePickedTags, resolveReference, resolveRules]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
