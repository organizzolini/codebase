import { Slider } from "../../../../../../../../ui/slider";

import { useQueryOptionSlider } from "./hooks/use-query-option-slider/use-query-option-slider";

import type { QueryMenuSliderInput } from "../../../../../../query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The slider's range and value, and its name. */
export interface QueryOptionSliderProperties {
  className?: string | undefined;
  input: QueryMenuSliderInput;
  name: string;
}

// 🧩 Component

/**
 * Draws a number as a slider with a readout, written as it is dragged.
 */
export function QueryOptionSlider(
  properties: Readonly<QueryOptionSliderProperties>,
): ReactNode {
  const {
    className = "flex w-44 items-center gap-3",
    input,
    name,
  } = properties;
  const { maximum, minimum, step, unit = "" } = input;

  // 🪝 Hooks
  const { onChange, shown } = useQueryOptionSlider(input);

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
        step={step}
        value={[shown]}
      />
      <span className="text-muted-foreground min-w-12 text-end text-xs tabular-nums">
        {`${String(shown)}${unit}`}
      </span>
    </div>
  );
}
