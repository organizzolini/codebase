import { PanelSelect } from "../panel-select/panel-select";

import type { QueryStripModel } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The camera strips, whose menus list the ready-made views. */
export interface SkyfieldPresetSelectProperties {
  camera: readonly QueryStripModel[];
  className?: string;
}

// 🧩 Component

/**
 * Renders a select of the camera's ready-made views, which a pick goes to.
 */
export function SkyfieldPresetSelect(
  properties: Readonly<SkyfieldPresetSelectProperties>,
): ReactNode {
  const { camera, className } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const presets = camera.flatMap(({ menu }) =>
    (menu?.items ?? []).flatMap(({ input, label, value }) =>
      menu && input === undefined ? [{ label, menu, value }] : [],
    ),
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skyfield-preset-select"
    >
      <PanelSelect
        label="Presets"
        onValueChange={(next) => {
          presets
            .find(({ value }) => value === next)
            ?.menu.onValueChange([next]);
        }}
        options={presets}
        placeholder="Presets"
        value=""
      />
    </div>
  );
}
