import { useMemo } from "react";

import { ZODIAC_DIMENSIONS } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.constants";

import type { EventQueryTag } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type { UseTagNestResult } from "./use-tag-nest.types";

// 🧩 Hook

/**
 * Nests the zodiac tags beneath their dimensions.
 */
export function useTagNest(): UseTagNestResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The tags split into blocks, each a tag directly beneath the root.
     */
    const splitTagBlocks = (
      tags: readonly EventQueryTag[],
    ): EventQueryTag[][] => {
      const blocks: EventQueryTag[][] = [];

      for (const tag of tags) {
        const block = blocks.at(-1);

        if (block === undefined || tag.value?.depth === 1) {
          blocks.push([tag]);
        } else {
          block.push(tag);
        }
      }

      return blocks;
    };
    /**
     * The tags drawn one step deeper than they sit in the data.
     */
    const deepenTags = (tags: readonly EventQueryTag[]): EventQueryTag[] => {
      const deeper: EventQueryTag[] = [];

      for (const tag of tags) {
        deeper.push({ ...tag, depth: (tag.value?.depth ?? 0) + 1 });
      }

      return deeper;
    };
    /**
     * Nests Element, Modality and Polarity inside Zodiac.
     */
    const nestZodiacDimensions = (
      tags: readonly EventQueryTag[],
    ): EventQueryTag[] => {
      const kept: EventQueryTag[] = [];
      const moved: EventQueryTag[] = [];
      let zodiacEnd = -1;

      for (const block of splitTagBlocks(tags)) {
        const name = block[0]?.name ?? "";

        if (ZODIAC_DIMENSIONS.includes(name)) {
          moved.push(...deepenTags(block));
        } else {
          kept.push(...block);

          if (name === "Zodiac") {
            zodiacEnd = kept.length;
          }
        }
      }

      return zodiacEnd === -1
        ? [...tags]
        : [...kept.slice(0, zodiacEnd), ...moved, ...kept.slice(zodiacEnd)];
    };

    return { nestZodiacDimensions };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
