import { useState } from "react";

import { NUMBER_OPERATORS } from "../../../../../../query-bar.constants";
import { BoundsForm } from "../bounds-form/bounds-form";

import type {
  QueryNumberOperator,
  QueryRangeLimits,
} from "../../../../../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The comparison, and what writes its new values. */
export interface NumberPanelProperties {
  className?: string | undefined;
  limits?: QueryRangeLimits | undefined;
  onApply: (values: readonly string[]) => void;
  operator: QueryNumberOperator;
  /**
   * Why no value can be applied, when none can.
   */
  toBlocked?: (() => string | undefined) | undefined;
  values: readonly string[];
}

// 🧩 Component

/**
 * Renders a comparison's one box or two; clearing them all applies no value.
 */
export function NumberPanel(
  properties: Readonly<NumberPanelProperties>,
): ReactNode {
  const { className, limits, onApply, operator, toBlocked, values } =
    properties;

  // 🪝 Hooks
  const [from, setFrom] = useState(values[0] ?? "");
  const [to, setTo] = useState(values[1] ?? "");

  // 🏗 Setup
  const boxes =
    NUMBER_OPERATORS[operator].count === 2
      ? [
          { label: "From", onChange: setFrom, value: from },
          { label: "To", onChange: setTo, value: to },
        ]
      : [{ label: "Value", onChange: setFrom, value: from }];
  const typed: string[] = [];

  for (const { value } of boxes) {
    if (value !== "") typed.push(value);
  }

  const [first = "0", second = first] = typed;
  // Clearing a rule's values removes it, which no cap refuses.
  const isCleared = typed.length === 0 && values.length > 0;
  let reason = isCleared ? undefined : toBlocked?.();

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
      error={
        Number(first) > Number(second)
          ? "From must be no greater than To."
          : undefined
      }
      limits={limits}
      onApply={() => {
        onApply(typed);
      }}
      testId="number-panel"
    />
  );
}
