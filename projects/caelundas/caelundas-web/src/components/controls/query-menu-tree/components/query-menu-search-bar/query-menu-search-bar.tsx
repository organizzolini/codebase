import { Search } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@codebase/presentation";

import type { KeyboardEvent, ReactNode, Ref as Reference } from "react";

// 🔖 Type

/** The search text, what changes it, and the keys passed on. */
export interface QueryMenuSearchBarProperties {
  className?: string;
  /**
   * Reaches the box, such as to focus it when a submenu opens by key.
   */
  inputRef?: Reference<HTMLInputElement> | undefined;
  /**
   * What the box is named by, for a screen reader.
   */
  label?: string;
  onKeyDown?: ((event: KeyboardEvent<HTMLInputElement>) => void) | undefined;
  onValueChange: (value: string) => void;
  placeholder?: string;
  /**
   * The text typed.
   */
  value: string;
}

// 🧩 Component

/**
 * Renders the search box above a menu's tree, which keeps the focus while the list is walked by keys.
 */
export function QueryMenuSearchBar(
  properties: Readonly<QueryMenuSearchBarProperties>,
): ReactNode {
  const {
    className = "p-1",
    inputRef: inputReference,
    label = "Search",
    onKeyDown,
    onValueChange,
    placeholder = "Search…",
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-menu-search-bar"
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
            onValueChange(event.target.value);
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          value={value}
        />
      </InputGroup>
    </div>
  );
}
