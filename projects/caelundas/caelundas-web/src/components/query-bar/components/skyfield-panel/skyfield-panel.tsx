import { useRef as useReference, useState } from "react";

import { QueryMenuTree } from "@codebase/presentation";

import { useSkyfieldStrips } from "../skyfield-strips/hooks/use-skyfield-strips/use-skyfield-strips";

import { SkyfieldDial } from "./components/skyfield-dial/skyfield-dial";
import { SkyfieldFocusButton } from "./components/skyfield-focus-button/skyfield-focus-button";
import { SkyfieldPlayer } from "./components/skyfield-player/skyfield-player";
import { SkyfieldPresetSelect } from "./components/skyfield-preset-select/skyfield-preset-select";
import { useSkyfieldDials } from "./hooks/use-skyfield-dials/use-skyfield-dials";

import type { ReactNode } from "react";

// 🔖 Type

/** Where the panel sits. */
export interface SkyfieldPanelProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders the skyfield's controls in few enough rows to leave the sky in view above them.
 */
export function SkyfieldPanel(
  properties: Readonly<SkyfieldPanelProperties>,
): ReactNode {
  const { className } = properties;

  // 🪝 Hooks
  const strips = useSkyfieldStrips();
  const { camera, focus, formatZoom, viewed } = strips;
  const { dials } = useSkyfieldDials({ camera, formatZoom, viewed });
  const [isChoosing, setIsChoosing] = useState(false);
  const panel = useReference<HTMLDivElement>(null);

  // 🏗 Setup
  const { menu } = focus;

  // 💪 Handlers
  // The choices take the focus with them, so the button that opened them has it.
  const closeChoices = (): void => {
    setIsChoosing(false);
    panel.current?.querySelector<HTMLElement>("[aria-expanded]")?.focus();
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={panel}
      className={className}
      data-testid="skyfield-panel"
    >
      <div className="flex gap-2">
        <SkyfieldFocusButton
          className="flex min-w-0 flex-1"
          focus={focus}
          isChoosing={isChoosing}
          onPress={() => {
            setIsChoosing(!isChoosing);
          }}
        />
        <SkyfieldPresetSelect
          camera={camera}
          className="w-28 shrink-0"
        />
      </div>
      {isChoosing && menu ? (
        <div
          onKeyDown={(event) => {
            // The choices are the innermost thing open.
            if (event.key === "Escape") {
              event.stopPropagation();
              closeChoices();
            }
          }}
          role="presentation"
        >
          <QueryMenuTree
            {...menu}
            label="Focus"
            // The sheet scrolls, so its choices must not.
            listClassName="p-1"
            onValueChange={(next) => {
              menu.onValueChange(next);
              closeChoices();
            }}
            focusSearch
          />
        </div>
      ) : (
        <>
          <SkyfieldPlayer
            className="flex items-center gap-1 min-[22.5rem]:gap-2"
            playback={strips.playback}
            strip={strips.playbackStrip}
            timestamp={strips.timestamp}
          />
          {dials.map((dial) => (
            <SkyfieldDial
              key={dial.strip.title}
              className="flex items-center pl-2.5"
              dial={dial}
            />
          ))}
        </>
      )}
    </div>
  );
}
