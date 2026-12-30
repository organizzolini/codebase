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
      <select
        aria-label="Presets"
        className="border-input bg-background min-h-11 w-full rounded-md border px-2 text-sm"
        onChange={({ target }) => {
          const picked = presets.find(({ value }) => value === target.value);

          picked?.menu.onValueChange([picked.value]);
        }}
        value=""
      >
        <option
          value=""
          disabled
        >
          Presets
        </option>
        {presets.map(({ label, value }) => (
          <option
            key={value}
            value={value}
          >
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
