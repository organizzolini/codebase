import { useState } from "react";

import type { QueryMenuSliderInput } from "../../use-query-menu-tree.types";
import type { UseQueryMenuSliderResult } from "./use-query-menu-slider.types";

// 🧩 Hook

/**
 * Gives a slider row's number, held while dragged, and writes a step of its declared range when released.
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

  // 💪 Handlers
  const onChange: UseQueryMenuSliderResult["onChange"] = (next) => {
    setDragged({ from: value, to: toStep(next, range) });
  };
  const onCommit: UseQueryMenuSliderResult["onCommit"] = (next) => {
    onValueChange(toStep(next, range));
  };

  // ♻️ Lifecycle

  // 🎁 Result
  // A drag made from another value has given way to the link.
  return {
    onChange,
    onCommit,
    shown: dragged?.from === value ? dragged.to : value,
  };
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
