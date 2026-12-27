import type { QueryFacetOptions } from "../../query-strip.types";
import type { UseListOptionsResult } from "./use-list-options.types";

// 🧩 Hook

/**
 * DOC:use-list-options
 */
export function useListOptions(): UseListOptionsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toListOptions };
}

// 🔏 Private Functions

/**
 * The move, only and remove handlers of one item, each undefined where it can
 * do nothing. No move parts items sharing an `either`.
 */
function toListOptions<T>(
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
