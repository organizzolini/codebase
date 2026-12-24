import { Search } from "lucide-react";
import { useEffect, useRef as useReference } from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../../../../ui/input-group";

import type { KeyboardEvent, ReactNode } from "react";

// 🔖 Type

/** The box's name, value, pointed row, and typing and key handlers. */
export interface QuerySearchProperties {
  /** The id of the row pointed to, the focus staying here. */
  activeId?: string | undefined;
  className?: string | undefined;
  /** Focuses the box on mount. */
  focusSearch?: boolean | undefined;
  label: string;
  /** The id of the tree. */
  listId: string;
  onChange: (query: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  placeholder?: string | undefined;
  query: string;
}

// 🧩 Component

/**
 * Renders a menu's search box, a combobox which keeps the focus over its tree.
 */
export function QuerySearch(
  properties: Readonly<QuerySearchProperties>,
): ReactNode {
  const {
    activeId,
    className = "p-1",
    focusSearch,
    label,
    listId,
    onChange,
    onKeyDown,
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
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded="true"
          aria-haspopup="tree"
          aria-label={label}
          autoComplete="off"
          onChange={(event) => {
            onChange(event.target.value);
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          role="combobox"
          value={query}
        />
      </InputGroup>
    </div>
  );
}
