import type { QueryFacetOptions } from "../../query-strip.types";
import type { UseListOptionsResult } from "./use-list-options.types";

// 🧩 Hook

/**
 * Gives the move, only and remove handlers of a listed item.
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
 * do nothing.
 */
function toListOptions<T>(
  items: readonly T[],
  index: number,
  onChange: (next: T[]) => void,
): QueryFacetOptions {
  const moveBy = (step: -1 | 1): (() => void) | undefined => {
    const start = Math.min(index, index + step);

    if (start < 0 || start + 2 > items.length) return undefined;

    return () => {
      onChange([
        ...items.slice(0, start),
        ...items.slice(start + 1, start + 2),
        ...items.slice(start, start + 1),
        ...items.slice(start + 2),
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
