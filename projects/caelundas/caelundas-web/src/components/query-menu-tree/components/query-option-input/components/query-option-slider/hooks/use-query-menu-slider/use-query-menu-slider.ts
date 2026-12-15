import { useState } from "react";

import type { QueryMenuSliderInput } from "../../../../../../hooks/use-query-menu-tree/use-query-menu-tree.types";
import type { UseQueryMenuSliderResult } from "./use-query-menu-slider.types";

// 🧩 Hook

/**
 * Gives a slider row's number, held while dragged, and writes each step of its declared range as it is reached.
 */
export function useQueryMenuSlider(
  input: Readonly<QueryMenuSliderInput>,
): UseQueryMenuSliderResult {
  const { maximum, minimum, onValueChange, step, value } = input;

  // 🪝 Hooks
  const [dragged, setDragged] = useState<
    undefined | { from: number; to: number }
  >();

  // 🏗 Setup
  const range = { maximum, minimum, step };
  // A drag made from another value has given way to the link.
  const shown = dragged?.from === value ? dragged.to : value;

  // 💪 Handlers
  const onChange: UseQueryMenuSliderResult["onChange"] = (next) => {
    const stepped = toStep(next, range);

    setDragged({ from: value, to: stepped });

    // Each step the thumb reaches is written, so the page follows the drag; a move within a step writes nothing.
    if (stepped !== shown) {
      onValueChange(stepped);
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { onChange, shown };
}

// 🔏 Private Functions

/**
 * The step of the range nearest a number, to the decimals of the step, so 0.1 times 3 reads 0.3.
 */
function toStep(
  next: number | readonly number[],
  range: Readonly<{ maximum: number; minimum: number; step: number }>,
): number {
  const number = typeof next === "number" ? next : (next[0] ?? range.minimum);
  const decimals = String(range.step).split(".")[1]?.length ?? 0;
  const steps = Math.round((number - range.minimum) / range.step);
  const stepped = Number(
    (range.minimum + steps * range.step).toFixed(decimals),
  );

  return Math.min(range.maximum, Math.max(range.minimum, stepped));
}
