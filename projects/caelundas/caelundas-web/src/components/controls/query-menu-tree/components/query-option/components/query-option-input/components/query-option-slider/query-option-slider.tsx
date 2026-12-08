import { Slider } from "@codebase/presentation";

import { useQueryMenuSlider } from "../../../../../../../../../hooks/query/use-query-menu-tree/hooks/use-query-menu-slider/use-query-menu-slider";

import type { QueryMenuSliderInput } from "../../../../../../../../../hooks/query/use-query-menu-tree/use-query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The slider's range and value, and the name it is announced by. */
export interface QueryOptionSliderProperties {
  className?: string;
  input: QueryMenuSliderInput;
  name: string;
}

// 🧩 Component

/**
 * Renders a number option as a slider over its declared range, with the value read out; it writes a step of the range when released.
 */
export function QueryOptionSlider(
  properties: Readonly<QueryOptionSliderProperties>,
): ReactNode {
  const { className = "flex items-center gap-3", input, name } = properties;
  const { maximum, minimum, step, unit = "" } = input;

  // 🪝 Hooks
  const { onChange, onCommit, shown } = useQueryMenuSlider(input);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-option-slider"
    >
      <Slider
        aria-label={name}
        max={maximum}
        min={minimum}
        onValueChange={onChange}
        onValueCommitted={onCommit}
        step={step}
        value={[shown]}
      />
      <span className="text-muted-foreground min-w-12 text-end text-xs tabular-nums">
        {`${String(shown)}${unit}`}
      </span>
    </div>
  );
}
