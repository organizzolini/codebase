import type {
  VirtualWindow,
  VirtualWindowInput,
} from "../../../components/layout-states/virtual-list/calendar-virtual-window.types";
import type { UseVirtualWindowResult } from "./use-virtual-window.types";

// 🧩 Hook

/**
 * Gives the virtual window functions.
 */
export function useVirtualWindow(): UseVirtualWindowResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getRowOffsets, getVirtualWindow };
}

// 🔏 Private Functions

/**
 * The first row whose bottom edge lies below a pixel, or the row count when
 * none does.
 */
function findFirstRowEndingAfter(
  offsets: readonly number[],
  pixel: number,
): number {
  let low = 0;
  let high = offsets.length - 1;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);

    // Past the last offset reads as NaN, which is never past the pixel.
    if (Number(offsets[middle + 1]) > pixel) {
      high = middle;
    } else {
      low = middle + 1;
    }
  }

  return low;
}

/**
 * Lays rows of the given heights end to end, returning each row's top and,
 * last, the height of them all.
 */
function getRowOffsets(heights: readonly number[]): number[] {
  const offsets = [0];
  let top = 0;

  for (const height of heights) {
    top += height;
    offsets.push(top);
  }

  return offsets;
}

/**
 * Picks the rows shown for a scroll position, plus overscan on each side, found by binary search over the offsets.
 */
function getVirtualWindow(input: VirtualWindowInput): VirtualWindow {
  const { offsets, overscan, scrollTop, viewportHeight } = input;
  const count = offsets.length - 1;

  if (count <= 0) {
    return { end: 0, start: 0 };
  }

  // The first row whose bottom lies below the top edge, and the first row
  // whose top lies at or below the bottom edge.
  const first = Math.min(
    count - 1,
    findFirstRowEndingAfter(offsets, scrollTop),
  );
  const last = Math.max(
    first + 1,
    findFirstRowEndingAfter(offsets, scrollTop + viewportHeight - 1) + 1,
  );

  return {
    end: Math.min(count, last + overscan),
    start: Math.max(0, first - overscan),
  };
}
