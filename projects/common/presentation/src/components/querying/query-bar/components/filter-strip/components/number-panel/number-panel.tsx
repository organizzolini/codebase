import { useState } from "react";

import { NUMBER_OPERATORS } from "../../../../query-bar.constants";
import { BoundsForm } from "../bounds-form/bounds-form";

import type {
  QueryNumberFilter,
  QueryRangeLimits,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The comparison, and what writes its new values. */
export interface NumberPanelProperties {
  /**
   * Why no value can be applied, when none can.
   */
  blocked?: string | undefined;
  className?: string | undefined;
  limits?: QueryRangeLimits | undefined;
  onApply: (values: readonly number[]) => void;
  rule: QueryNumberFilter;
}

// 🧩 Component

/**
 * Renders a comparison's one box or two; clearing them all applies no value.
 */
export function NumberPanel(
  properties: Readonly<NumberPanelProperties>,
): ReactNode {
  const { blocked, className, limits, onApply, rule } = properties;

  // 🪝 Hooks
  const [from, setFrom] = useState(String(rule.values[0] ?? ""));
  const [to, setTo] = useState(String(rule.values[1] ?? ""));

  // 🏗 Setup
  const isPair = NUMBER_OPERATORS[rule.operator].count === 2;
  const boxes = isPair
    ? [
        { label: "From", onChange: setFrom, value: from },
        { label: "To", onChange: setTo, value: to },
      ]
    : [{ label: "Value", onChange: setFrom, value: from }];
  const typed: number[] = [];

  for (const { value } of boxes) {
    if (value !== "") typed.push(Number(value));
  }

  const [first = 0, second = first] = typed;
  // Clearing a rule's values removes it, which no cap refuses.
  const isCleared = typed.length === 0 && rule.values.length > 0;
  let reason = isCleared ? undefined : blocked;

  if (typed.length > 0 && typed.length < boxes.length) {
    reason = "Enter both values.";
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <BoundsForm
      blocked={reason}
      boxes={boxes}
      className={className}
      error={first > second ? "From must be no greater than To." : undefined}
      limits={limits}
      onApply={() => {
        onApply(typed);
      }}
      testId="number-panel"
    />
  );
}
