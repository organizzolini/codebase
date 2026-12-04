import { useMemo } from "react";

import { toEventFilterInput } from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities";
import { CUSTOM_ID } from "../../../components/calendar-query/calendar-view-strip/calendar-view-strip.constants";

import { useViewChoices } from "./hooks/use-view-choices/use-view-choices";
import { useViewNodes } from "./hooks/use-view-nodes/use-view-nodes";
import { useViewPicks } from "./hooks/use-view-picks/use-view-picks";

import type {
  ViewResolved,
  ViewSelection,
} from "../../../components/calendar-query/calendar-view-strip/calendar-view-strip.types";
import type { UseViewStripResult } from "./use-view-strip.types";

// 🧩 Hook

/**
 * Resolves the saved views and finds the active one.
 */
export function useViewStrip(): UseViewStripResult {
  // 🪝 Hooks
  const { listViewChoices, resolveViews } = useViewChoices();

  const { resolvePickedTags, resolveReference, resolveRules } = useViewPicks();

  const { findRoot, resolveReferenceNode } = useViewNodes();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** What a view writes to the link, or nothing without the data. */
    const getViewSelection = (
      views: readonly ViewResolved[],
      id: string | undefined,
    ): undefined | ViewSelection => {
      for (const view of views) {
        if (view.id === id) {
          return { filter: view.filter, group: view.group, sort: view.sort };
        }
      }

      return undefined;
    };
    /** A selection written one way whatever the order of its keys. */
    const toSelectionKey = (selection: Readonly<ViewSelection>): string => {
      const group: unknown[] = [];
      const sort: unknown[] = [];

      for (const level of selection.group ?? []) {
        group.push([level.field, level.parent, level.depth, level.tags]);
      }

      for (const one of selection.sort ?? []) {
        sort.push([one.key, one.direction, one.tag, one.metric]);
      }

      return JSON.stringify([
        toEventFilterInput(selection.filter),
        group,
        sort,
      ]);
    };
    /** The id of the view the link's filter shows. */
    const findActiveViewId = (
      views: readonly ViewResolved[],
      current: Readonly<ViewSelection>,
    ): string => {
      const key = toSelectionKey(current);

      for (const view of views) {
        if (toSelectionKey(view) === key) {
          return view.id;
        }
      }

      return CUSTOM_ID;
    };

    return {
      findActiveViewId,
      getViewSelection,
      listViewChoices,
      resolveViews,
    };
  }, [
    findRoot,
    resolveReferenceNode,
    resolveRules,
    resolvePickedTags,
    resolveReference,
    resolveViews,
    listViewChoices,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
