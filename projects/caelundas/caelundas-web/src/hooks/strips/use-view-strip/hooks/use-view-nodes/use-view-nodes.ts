import { useMemo } from "react";

import { TAG_FIELD_PREFIX } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";

import type { EventFacet } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventFilterNode } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { ViewTagsReference } from "../../../../../components/calendar-query/calendar-view-strip/calendar-view-strip.types";
import type { UseViewNodesResult } from "./use-view-nodes.types";

// 🧩 Hook

/**
 * Holds findRoot, listTagIds, toTagRule, resolveReferenceNode.
 */
export function useViewNodes(): UseViewNodesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The facet of the root with this name. */
    const findRoot = (
      facets: readonly EventFacet[],
      name: string,
    ): EventFacet | undefined => {
      for (const facet of facets) {
        if (facet.name === name) {
          return facet;
        }
      }

      return undefined;
    };
    /** The ids of the tags a root has at the paths. */
    const listTagIds = (
      facet: EventFacet,
      paths: readonly string[],
    ): string[] => {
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
    };
    /**
     * One rule of a view over a tag root's tags.
     */
    const toTagRule = (
      id: string,
      facet: EventFacet,
      pick: Readonly<{ ids: string[]; operator: "is_any_of" | "is_none_of" }>,
    ): EventFilterNode => {
      return {
        id,
        operator: pick.operator,
        path: [`${TAG_FIELD_PREFIX}${facet.id}`],
        type: "rule",
        value: pick.ids,
      };
    };
    /** The node a root's tags resolve to, paths as "or" rules. */
    const resolveReferenceNode = (
      id: string,
      facet: EventFacet,
      reference: Readonly<ViewTagsReference>,
    ): EventFilterNode | undefined => {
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
    };

    return { findRoot, resolveReferenceNode };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
