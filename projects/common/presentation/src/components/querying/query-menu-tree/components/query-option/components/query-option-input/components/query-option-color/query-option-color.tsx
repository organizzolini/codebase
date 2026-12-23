import { useState } from "react";

import { ColorPicker } from "../../../../../../../../reui/color-picker";

import type { QueryMenuColorInput } from "../../../../../../query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The color held, and the picker's name. */
export interface QueryOptionColorProperties {
  className?: string | undefined;
  input: QueryMenuColorInput;
  name: string;
}

// 🧩 Component

/**
 * Renders a color picker, writing the hexadecimal when a pick ends.
 */
export function QueryOptionColor(
  properties: Readonly<QueryOptionColorProperties>,
): ReactNode {
  const { className = "flex w-44", input, name } = properties;
  const { onValueChange, value } = input;

  // 🪝 Hooks
  // A pick made over another value has given way to the input's.
  const [picked, setPicked] = useState<
    undefined | { from: string; to: string }
  >();

  // 🏗 Setup

  // 💪 Handlers
  const handleChange = (next: null | string): void => {
    setPicked(next === null ? undefined : { from: value, to: next });
  };
  const handleCommit = (next: null | string): void => {
    if (next !== null) {
      onValueChange(next.toLowerCase());
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-option-color"
    >
      <ColorPicker
        aria-label={name}
        className="w-full"
        onValueChange={handleChange}
        onValueCommit={handleCommit}
        value={picked?.from === value ? picked.to : value}
      />
    </div>
  );
}
