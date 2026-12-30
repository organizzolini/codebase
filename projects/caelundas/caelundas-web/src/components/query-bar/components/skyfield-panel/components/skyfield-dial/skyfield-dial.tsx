import { useState } from "react";

import { DialStep } from "./components/dial-step/dial-step";

import type { SkyfieldDialModel } from "../../hooks/use-skyfield-dials/use-skyfield-dials.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The camera setting the dial moves. */
export interface SkyfieldDialProperties {
  className?: string;
  dial: SkyfieldDialModel;
}

// 🧩 Component

/**
 * Renders one camera setting as its name and value, a slider, and a step button either side.
 */
export function SkyfieldDial(
  properties: Readonly<SkyfieldDialProperties>,
): ReactNode {
  const { className, dial } = properties;
  const { maximum, minimum, onValueChange, step, strip, toText, value } = dial;

  // 🪝 Hooks
  /** Where the slider was moved to, until the link says so too. */
  const [moved, setMoved] = useState<{ from: number; to: number }>();

  // 🏗 Setup
  const [back] = strip.facets;
  const next = back?.segments?.at(-1);
  const place = moved?.to ?? value;

  // 💪 Handlers

  // ♻️ Lifecycle
  if (moved !== undefined && moved.from !== value) setMoved(undefined);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label={strip.title}
      className={className}
      data-testid="skyfield-dial"
      role="group"
    >
      <span className="w-20 shrink-0 text-xs">
        <span className="text-muted-foreground block">{strip.title}</span>
        <span className="tabular-nums">{toText(place)}</span>
      </span>
      <DialStep
        className="shrink-0"
        step={back}
      />
      <input
        aria-label={strip.title}
        aria-valuetext={toText(place)}
        className="accent-primary h-11 min-w-0 flex-1 touch-none"
        max={maximum}
        min={minimum}
        onChange={(event) => {
          const to = event.target.valueAsNumber;

          setMoved({ from: value, to });
          onValueChange(to);
        }}
        step={step}
        type="range"
        value={place}
      />
      <DialStep
        className="shrink-0"
        step={next}
      />
    </div>
  );
}
