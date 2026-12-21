import { Search } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../../../../ui/input-group";

import type { ReactNode } from "react";

// 🔖 Type

/** What the box is named, what it holds, and what typing or Down does. */
export interface QuerySearchProperties {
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
  const { label, onArrowDown, onChange, query } = properties;

  // 🎨 Markup
  return (
    <div className="p-1">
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
