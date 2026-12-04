import { useMemo } from "react";

import {
  LINE_END_ATTRIBUTE,
  LINE_START_ATTRIBUTE,
  STRIP_ITEM_SELECTOR,
} from "../../use-strip-lines.constants";

import type { StripLineFlags } from "../../use-strip-lines.types";
import type { UseStripMarksResult } from "./use-strip-marks.types";

// 🧩 Hook

/**
 * Marks the lines a strip wraps onto.
 */
export function useStripMarks(): UseStripMarksResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The strip's items in document order.
     */
    const getItems = (root: HTMLElement): HTMLElement[] => {
      return [...root.querySelectorAll<HTMLElement>(STRIP_ITEM_SELECTOR)];
    };
    /**
     * Writes each item's flags as attributes; whether any opener changed.
     */
    const setFlags = (
      items: readonly HTMLElement[],
      flags: readonly StripLineFlags[],
    ): boolean => {
      let changed = false;

      for (const [index, item] of items.entries()) {
        const isStart = flags[index]?.isStart === true;

        if (item.hasAttribute(LINE_START_ATTRIBUTE) !== isStart) {
          item.toggleAttribute(LINE_START_ATTRIBUTE, isStart);
          changed = true;
        }

        item.toggleAttribute(LINE_END_ATTRIBUTE, flags[index]?.isEnd === true);
      }

      return changed;
    };
    /**
     * Reads where each item's line begins and ends from its top edge.
     */
    const getLineFlags = (tops: readonly number[]): StripLineFlags[] => {
      const flags: StripLineFlags[] = [];

      for (const [index, top] of tops.entries()) {
        flags.push({
          isEnd: index === tops.length - 1 || tops[index + 1] !== top,
          isStart: index > 0 && tops[index - 1] !== top,
        });
      }

      return flags;
    };
    /** Flags the items that open and close a line. */
    const markStripLines = (root: HTMLElement): void => {
      const items = getItems(root);

      setFlags(
        items,
        items.map(() => ({ isEnd: false, isStart: false })),
      );

      for (let pass = 0; pass <= items.length; pass += 1) {
        const tops = items.map((item) => Math.round(item.offsetTop));

        if (!setFlags(items, getLineFlags(tops))) {
          return;
        }
      }
    };
    /** The nearest ancestor that draws a box. */
    const getBoxElement = (root: HTMLElement): HTMLElement => {
      let element = root;

      while (
        getComputedStyle(element).display === "contents" &&
        element.parentElement !== null
      ) {
        element = element.parentElement;
      }

      return element;
    };

    return { getBoxElement, getLineFlags, markStripLines };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
