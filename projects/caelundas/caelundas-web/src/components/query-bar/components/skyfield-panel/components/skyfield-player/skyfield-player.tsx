import { Repeat } from "lucide-react";

import { Button } from "@codebase/presentation";

import { useSkyfieldPlayback } from "../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { SKYFIELD_PLAYBACK_SPEEDS } from "../../../../../skyfield/hooks/use-skyfield/skyfield.constants";
import { StripStep } from "../strip-step/strip-step";

import type { SkyfieldPlaybackState } from "../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { QueryStripModel } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** Where playback is, and how that reads. */
export interface SkyfieldPlayerProperties {
  className?: string;
  playback: Readonly<SkyfieldPlaybackState>;
  /** The Play strip, whose first and last buttons it has. */
  strip: QueryStripModel;
  timestamp: string;
}

// 🧩 Component

/**
 * Renders playback's controls in one row: play, the time, speed, loop, and reset.
 */
export function SkyfieldPlayer(
  properties: Readonly<SkyfieldPlayerProperties>,
): ReactNode {
  const { className, playback, strip, timestamp } = properties;

  // 🪝 Hooks
  const { setSkyfieldPlaybackSpeed, toggleSkyfieldPlaybackLoop } =
    useSkyfieldPlayback();

  // 🏗 Setup
  const { loop, speed } = playback;
  const [toggle] = strip.facets;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label={strip.title}
      className={className}
      data-testid="skyfield-player"
      role="group"
    >
      <StripStep
        className="shrink-0"
        step={toggle}
        variant="outline"
      />
      {/* The date and the time each stay whole on the narrowest phone. */}
      <span className="flex min-w-0 flex-1 flex-wrap gap-x-1 text-xs whitespace-nowrap tabular-nums">
        {timestamp.split(" ").map((part) => (
          <span key={part}>{part}</span>
        ))}
      </span>
      <select
        aria-label="Speed"
        className="border-input bg-background min-h-11 rounded-md border px-1 text-sm"
        onChange={(event) => {
          const picked = SKYFIELD_PLAYBACK_SPEEDS.find(
            ({ value }) => value === event.target.value,
          );

          if (picked) setSkyfieldPlaybackSpeed(picked.value);
        }}
        value={speed}
      >
        {SKYFIELD_PLAYBACK_SPEEDS.map(({ label, value }) => (
          <option
            key={value}
            value={value}
          >
            {label}
          </option>
        ))}
      </select>
      <Button
        aria-label="Loop"
        aria-pressed={loop}
        className="aria-pressed:bg-accent size-11 shrink-0"
        onClick={toggleSkyfieldPlaybackLoop}
        variant="ghost"
      >
        <Repeat aria-hidden="true" />
      </Button>
      <StripStep
        className="shrink-0"
        step={toggle?.segments?.at(-1)}
      />
    </div>
  );
}
