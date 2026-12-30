import { ChevronDown } from "lucide-react";

import type { ReactNode } from "react";

// 🔖 Type

/** What the select is called, offers, and has picked. */
export interface PanelSelectProperties {
  className?: string;
  label: string;
  onValueChange: (value: string) => void;
  options: readonly Readonly<{ label: string; value: string }>[];
  /** Shown while nothing is picked, as a select of actions always is. */
  placeholder?: string;
  value: string;
}

// 🧩 Component

/**
 * Renders the device's own select, with its arrow inset as the buttons' icons are.
 */
export function PanelSelect(
  properties: Readonly<PanelSelectProperties>,
): ReactNode {
  const { className, label, onValueChange, options, placeholder, value } =
    properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="panel-select"
    >
      <div className="relative">
        <select
          aria-label={label}
          className="border-input bg-background min-h-11 w-full appearance-none rounded-lg border pr-8 pl-2.5 text-sm"
          onChange={({ target }) => {
            onValueChange(target.value);
          }}
          value={value}
        >
          {placeholder === undefined ? null : (
            <option
              value=""
              disabled
            >
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2"
        />
      </div>
    </div>
  );
}
