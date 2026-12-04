import { useMemo } from "react";

import { useGroupSteps } from "../use-group-steps/use-group-steps";

import type { GroupField } from "../../../components/gallery/gallery-group-by/gallery-group-by.types";
import type {
  GroupedItem,
  GroupExtent,
  GroupStep,
} from "../../../components/gallery/grouped-gallery/grouped-gallery.types";
import type { GalleryMeander } from "../../../components/gallery/meander-gallery/meanders-api.types";
import type { UseGroupedItemsResult } from "./use-grouped-items.types";

// 🧩 Hook

/**
 * Lays meanders out as cards under group headers.
 */
export function useGroupedItems(): UseGroupedItemsResult {
  // 🪝 Hooks
  const { describeKey, readSteps } = useGroupSteps();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The cards under one header as one item, none for no cards, keyed by place.
     */
    const toCards = (
      run: readonly GalleryMeander[],
      place: number,
    ): GroupedItem[] => {
      return run.length === 0
        ? []
        : [{ key: `cards#${String(place)}`, kind: "cards", meanders: run }];
    };
    /**
     * The headers of the levels from the first that changed, a group continued when it began before the pages showing.
     */
    const toHeaders = (
      steps: readonly GroupStep[],
      level: number,
      context: Readonly<{
        extents: ReadonlyMap<string, GroupExtent>;
        isFirst: boolean;
        offset: number;
      }>,
    ): GroupedItem[] => {
      return steps.slice(level).map((step, index): GroupedItem => {
        const extent = context.extents.get(step.id);

        return {
          count: extent?.count ?? 0,
          depth: level + index,
          isContinued: context.isFirst && (extent?.start ?? 0) < context.offset,
          key: step.id,
          kind: "header",
          label: `${step.field?.label ?? step.name}: ${describeKey(step.field, step.key)}`,
        };
      });
    };
    /**
     * Lays the meanders out as one flat list: rows of cards, and a header for each level wherever a group's keys change.
     */
    const buildGroupedItems = (
      meanders: readonly GalleryMeander[],
      context: Readonly<{
        extents: ReadonlyMap<string, GroupExtent>;
        fields: readonly GroupField[];
        grouping: readonly string[];
        /** How many meanders come before the first of these, over every page. */
        offset: number;
      }>,
    ): GroupedItem[] => {
      const { fields, grouping } = context;
      const items: GroupedItem[] = [];
      // The levels of the meander before, and the cards since its header.
      const state = {
        previous: [] as GroupStep[],
        run: [] as GalleryMeander[],
      };

      for (const meander of meanders) {
        const steps = readSteps(meander, grouping, fields);
        const level = steps.findIndex(
          ({ id }, depth) => id !== state.previous[depth]?.id,
        );

        if (level !== -1) {
          items.push(
            ...toCards(state.run, items.length),
            ...toHeaders(steps, level, {
              extents: context.extents,
              isFirst: state.previous.length === 0,
              offset: context.offset,
            }),
          );
          state.run = [];
        }

        state.run.push(meander);
        state.previous = steps;
      }

      items.push(...toCards(state.run, items.length));

      return items;
    };

    return { buildGroupedItems };
  }, [readSteps, describeKey]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
