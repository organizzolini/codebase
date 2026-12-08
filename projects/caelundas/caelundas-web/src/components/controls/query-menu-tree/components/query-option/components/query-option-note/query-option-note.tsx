import type { ReactNode } from "react";

// 🔖 Type

/**
 * The note an option shows beneath its name.
 */
export interface QueryOptionNoteProperties {
  className?: string;
  /**
   * What the option adds to its name; nothing is drawn when absent.
   */
  note?: string | undefined;
}

// 🧩 Component

/**
 * Renders the muted note beneath an option's name, such as the other parents of a tag.
 */
export function QueryOptionNote(
  properties: Readonly<QueryOptionNoteProperties>,
): ReactNode {
  const { className = "text-muted-foreground truncate text-xs", note } =
    properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (note === undefined || note === "") {
    return null;
  }

  // 🎨 Markup
  return (
    <span
      className={className}
      data-testid="query-option-note"
    >
      {note}
    </span>
  );
}
