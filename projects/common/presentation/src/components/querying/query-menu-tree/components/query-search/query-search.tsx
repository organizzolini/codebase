import { Search } from "lucide-react";
import { useEffect, useRef as useReference } from "react";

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
  /** Focuses the box on mount. */
  focusSearch?: boolean | undefined;
  label: string;
  onArrowDown: () => void;
  onChange: (query: string) => void;
  onEnter?: (() => void) | undefined;
  placeholder?: string | undefined;
  query: string;
}

// 🧩 Component

/**
 * Renders a menu's search box, which Down leaves for the first row.
 */
export function QuerySearch(
  properties: Readonly<QuerySearchProperties>,
): ReactNode {
  const {
    className = "p-1",
    focusSearch,
    label,
    onArrowDown,
    onChange,
    onEnter,
    placeholder = "Search…",
    query,
  } = properties;

  // 🪝 Hooks
  const inputReference = useReference<HTMLInputElement>(null);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (focusSearch === true) {
      inputReference.current?.focus();
    }
  }, [focusSearch, inputReference]);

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
          ref={inputReference}
          aria-label={label}
          autoComplete="off"
          onChange={(event) => {
            onChange(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              onArrowDown();
            } else if (event.key === "Enter") {
              onEnter?.();
            }
          }}
          placeholder={placeholder}
          value={query}
        />
      </InputGroup>
    </div>
  );
}
