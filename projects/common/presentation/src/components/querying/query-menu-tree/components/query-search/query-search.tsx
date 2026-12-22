import { Search } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../../../../ui/input-group";

import type { ReactNode } from "react";

// 🔖 Type

/** The box's name, value, and typing and Down handlers. */
export interface QuerySearchProperties {
  className?: string | undefined;
  label: string;
  onArrowDown: () => void;
  onChange: (query: string) => void;
  query: string;
}

// 🧩 Component

/**
 * Renders a menu's search box, which Down leaves for the first row.
 */
export function QuerySearch(
  properties: Readonly<QuerySearchProperties>,
): ReactNode {
  const { className = "p-1", label, onArrowDown, onChange, query } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-search"
    >
      <InputGroup>
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          aria-label={label}
          autoComplete="off"
          onChange={(event) => {
            onChange(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              onArrowDown();
            }
          }}
          placeholder="Search…"
          value={query}
        />
      </InputGroup>
    </div>
  );
}
