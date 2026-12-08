import { useState } from "react";

import { ColorPicker } from "@codebase/presentation";

import type { QueryMenuColorInput } from "../../../../../../../../../hooks/query/use-query-menu-tree/use-query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The color held, and the name the picker is announced by. */
export interface QueryOptionColorProperties {
  className?: string;
  input: QueryMenuColorInput;
  name: string;
}

// 🧩 Component

/**
 * Renders a color option as the ReUI color picker, its trigger a swatch and the hexadecimal; the link is written when a pick ends.
 */
export function QueryOptionColor(
  properties: Readonly<QueryOptionColorProperties>,
): ReactNode {
  const { className = "flex", input, name } = properties;
  const { onValueChange, value } = input;

  // 🪝 Hooks
  // A pick made over another value has given way to the link.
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
