import { ChevronDown, ChevronRight } from "lucide-react";

import { Button } from "@codebase/presentation";

import type { MouseEvent, ReactNode } from "react";

// 🔖 Type

/** Whether the row opens, is open, and what the caret does. */
export interface QueryOptionExpandButtonProperties {
  className?: string;
  /**
   * Whether items lie beneath the row; a leaf draws only a spacer.
   */
  isBranch: boolean;
  isExpanded: boolean;
  name: string;
  onToggle: () => void;
}

// 🧩 Component

/**
 * Renders the caret at a row's head that opens or closes the items beneath it.
 */
export function QueryOptionExpandButton(
  properties: Readonly<QueryOptionExpandButtonProperties>,
): ReactNode {
  const {
    className = "text-muted-foreground aria-expanded:text-muted-foreground aria-expanded:bg-transparent aria-expanded:hover:bg-muted size-5 shrink-0",
    isBranch,
    isExpanded,
    name,
    onToggle,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const handleClick = (event: MouseEvent): void => {
    event.stopPropagation();
    onToggle();
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (!isBranch) {
    return (
      <span
        aria-hidden="true"
        className={className}
        data-testid="query-option-expand-button"
      />
    );
  }

  // 🎨 Markup
  return (
    <Button
      aria-expanded={isExpanded}
      aria-label={`${isExpanded ? "Collapse" : "Expand"} ${name}`}
      className={className}
      data-testid="query-option-expand-button"
      onClick={handleClick}
      size="icon-xs"
      tabIndex={-1}
      variant="ghost"
    >
      {isExpanded ? (
        <ChevronDown aria-hidden="true" />
      ) : (
        <ChevronRight aria-hidden="true" />
      )}
    </Button>
  );
}
