import { useState } from "react";

import { StripStep } from "../strip-step/strip-step";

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
  const { maximum, minimum, onRelease, onValueChange, step } = dial;
  const { strip, toText, value } = dial;

  // 🪝 Hooks
  /** Where the slider was moved to, until the link says so too. */
  const [moved, setMoved] = useState<{ from: number; to: number }>();
  const [isHeld, setIsHeld] = useState(false);

  // 🏗 Setup
  const [back] = strip.facets;
  const next = back?.segments?.at(-1);
  const place = moved?.to ?? value;

  // 💪 Handlers
  const release = (): void => {
    setIsHeld(false);
    // What the setting did meanwhile was this drag's own doing.
    setMoved(moved && { ...moved, from: value });
    onRelease();
  };

  // ♻️ Lifecycle
  // Under a finger the slider stays put, whatever the sky reports on its way.
  if (!isHeld && moved !== undefined && moved.from !== value) {
    setMoved(undefined);
  }

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label={strip.title}
      className={className}
      data-testid="skyfield-dial"
      role="group"
    >
      <span className="w-18 shrink-0 text-xs">
        <span className="text-muted-foreground block">{strip.title}</span>
        <span className="tabular-nums">{toText(place)}</span>
      </span>
      <StripStep
        className="shrink-0"
        step={back}
      />
      <input
        aria-label={strip.title}
        aria-valuetext={toText(place)}
        className="accent-primary h-11 min-w-0 flex-1 touch-none disabled:opacity-50"
        disabled={maximum === minimum}
        max={maximum}
        min={minimum}
        onBlur={release}
        onChange={(event) => {
          const to = event.target.valueAsNumber;

          setMoved({ from: value, to });
          onValueChange(to);
        }}
        onPointerCancel={release}
        onPointerDown={() => {
          setIsHeld(true);
        }}
        onPointerUp={release}
        step={step}
        type="range"
        value={place}
      />
      <StripStep
        className="shrink-0"
        step={next}
      />
    </div>
  );
}
