import { useState } from "react";

import type { QueryMenuSliderInput } from "../../../../../../../../query-menu-tree.types";
import type { UseQueryOptionSliderResult } from "./use-query-option-slider.types";

// 🧩 Hook

/**
 * Gives a slider's number, held while dragged, writing each step as it is reached.
 */
export function useQueryOptionSlider(
  input: Readonly<QueryMenuSliderInput>,
): UseQueryOptionSliderResult {
  const { maximum, minimum, onValueChange, step, value } = input;

  // 🪝 Hooks
  const [held, setHeld] = useState<{ seen: number; to?: number }>({
    seen: value,
  });

  // A new value drops the held one, set during render so it never shows stale.
  if (held.seen !== value) {
    setHeld({ seen: value });
  }

  // 🏗 Setup
  const range = { maximum, minimum, step };
  const shown = held.seen === value ? (held.to ?? value) : value;

  // 💪 Handlers
  const onChange: UseQueryOptionSliderResult["onChange"] = (next) => {
    const stepped = toStep(next, range);

    setHeld({ seen: value, to: stepped });

    // A move within a step writes nothing.
    if (stepped !== shown) {
      onValueChange(stepped);
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { onChange, shown };
}

// 🔏 Private Functions

/** The nearest step of the range, to the step's decimals, so 0.1 thrice reads 0.3. */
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
