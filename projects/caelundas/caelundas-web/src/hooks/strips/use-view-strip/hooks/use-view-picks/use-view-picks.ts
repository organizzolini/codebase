import { useMemo } from "react";

import { TAG_FIELD_PREFIX } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { useViewNodes } from "../use-view-nodes/use-view-nodes";

import type {
  EventFacet,
  EventFacetValue,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventFilterNode } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { EventGroupLevel } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  ViewDefinition,
  ViewLevelReference,
} from "../../../../../components/calendar-query/calendar-view-strip/calendar-view-strip.types";
import type { UseViewPicksResult } from "./use-view-picks.types";

// 🧩 Hook

/**
 * Holds resolveRules, findTag, resolvePickedTags, resolveReference.
 */
export function useViewPicks(): UseViewPicksResult {
  // 🪝 Hooks
  const { findRoot } = useViewNodes();

  const { resolveReferenceNode } = useViewNodes();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The filter nodes the definition's tags resolve to. */
    const resolveRules = (
      definition: Readonly<ViewDefinition>,
      facets: readonly EventFacet[],
    ): EventFilterNode[] => {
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
    };
    /** The tag of a root at a path beneath it. */
    const findTag = (
      facet: Readonly<EventFacet>,
      path: string,
    ): EventFacetValue | undefined => {
      for (const value of facet.values) {
        if (value.path === path) {
          return value;
        }
      }

      return undefined;
    };
    /** The level of one group for each tag a reference lists. */
    const resolvePickedTags = (
      reference: Readonly<ViewLevelReference>,
      facets: readonly EventFacet[],
    ): EventGroupLevel | undefined => {
      const facet = findRoot(facets, reference.root);
      const tags: string[] = [];

      for (const path of reference.paths ?? []) {
        const tag = facet === undefined ? undefined : findTag(facet, path);

        if (tag !== undefined) {
          tags.push(tag.id);
        }
      }

      return facet === undefined || tags.length === 0
        ? undefined
        : { field: `${TAG_FIELD_PREFIX}${facet.id}`, tags };
    };
    /** What a level or sort reference names: its root's field and tag. */
    const resolveReference = (
      reference: Readonly<ViewLevelReference>,
      facets: readonly EventFacet[],
    ): undefined | { field: string; tag?: string } => {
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
    };

    return { resolvePickedTags, resolveReference, resolveRules };
  }, [findRoot, resolveReferenceNode]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
