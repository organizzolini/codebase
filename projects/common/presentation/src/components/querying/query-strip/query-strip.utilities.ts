import {
  LINE_END_ATTRIBUTE,
  LINE_START_ATTRIBUTE,
  STRIP_ITEM_SELECTOR,
} from "./query-strip.constants";

import type { QueryFacetOptions } from "./query-strip.types";

// 🌎 Public Functions

/** Marks which items begin and end a line, again on changes, until unmounted. */
export function observeStripLines(root: HTMLDivElement): () => void {
  const update = (): void => {
    markStripLines(root);
  };
  const resizeObserver = new ResizeObserver(update);
  const mutationObserver = new MutationObserver(update);
  const box = getBoxElement(root);

  // Strips share the box's lines, so a change in any of them can move another's.
  // The flags are attributes, which go unobserved, so marking cannot loop.
  resizeObserver.observe(box);
  mutationObserver.observe(box, {
    characterData: true,
    childList: true,
    subtree: true,
  });
  markStripLines(root);

  return () => {
    resizeObserver.disconnect();
    mutationObserver.disconnect();
  };
}

/**
 * The move, only and remove handlers of one item, each undefined where it can
 * do nothing. No move parts items sharing an `either`.
 */
export function toListOptions<T>(
  items: readonly T[],
  index: number,
  onChange: (next: T[]) => void,
): Pick<
  QueryFacetOptions,
  "onMoveLeft" | "onMoveRight" | "onOnly" | "onRemove"
> {
  const groups: unknown[] = [];

  for (const item of items) {
    const isGrouped =
      typeof item === "object" && item !== null && "either" in item;

    groups.push(isGrouped ? item.either : undefined);
  }

  const moveBy = (step: -1 | 1): (() => void) | undefined => {
    let start = Math.min(index, index + step);
    const middle = start + 1;
    let end = middle + 1;

    if (start < 0 || end > items.length) return undefined;

    const before = groups[start];
    const after = groups[middle];

    // Past its group, an item takes all of it along.
    if (before === undefined || before !== after) {
      while (before !== undefined && groups[start - 1] === before) start -= 1;
      while (after !== undefined && groups[end] === after) end += 1;
    }

    return () => {
      onChange([
        ...items.slice(0, start),
        ...items.slice(middle, end),
        ...items.slice(start, middle),
        ...items.slice(end),
      ]);
    };
  };

  return {
    onMoveLeft: moveBy(-1),
    onMoveRight: moveBy(1),
    onOnly:
      items.length > 1
        ? () => {
            onChange(items.slice(index, index + 1));
          }
        : undefined,
    onRemove: () => {
      onChange(items.filter((_item, other) => other !== index));
    },
  };
}

// 🔏 Private Functions

/** The nearest ancestor that draws a box, since the strip's own does not. */
function getBoxElement(root: HTMLElement): HTMLElement {
  let element = root;

  while (
    getComputedStyle(element).display === "contents" &&
    element.parentElement !== null
  ) {
    element = element.parentElement;
  }

  return element;
}

/**
 * Flags the items that open and close a line, until no opener moves: flagging
 * one drops its join, which can push items down.
 */
function markStripLines(root: HTMLElement): void {
  const items = [...root.querySelectorAll<HTMLElement>(STRIP_ITEM_SELECTOR)];

  for (const item of items) {
    item.removeAttribute(LINE_START_ATTRIBUTE);
  }

  for (let pass = 0; pass <= items.length; pass += 1) {
    if (!setLineFlags(items)) {
      return;
    }
  }
}

/** Writes each item's flags from its top edge; whether any opener changed. */
function setLineFlags(items: readonly HTMLElement[]): boolean {
  const tops: number[] = [];
  let changed = false;

  for (const item of items) {
    tops.push(Math.round(item.offsetTop));
  }

  for (const [index, item] of items.entries()) {
    const isStart = index > 0 && tops[index - 1] !== tops[index];

    if (item.hasAttribute(LINE_START_ATTRIBUTE) !== isStart) {
      item.toggleAttribute(LINE_START_ATTRIBUTE, isStart);
      changed = true;
    }

    item.toggleAttribute(LINE_END_ATTRIBUTE, tops[index + 1] !== tops[index]);
  }

  return changed;
}
