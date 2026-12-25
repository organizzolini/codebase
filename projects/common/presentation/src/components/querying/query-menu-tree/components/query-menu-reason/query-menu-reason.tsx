import type { ReactNode } from "react";

// 🔖 Type

/** Why rows cannot be picked, empty when they all can. */
export interface QueryMenuReasonProperties {
  className?: string | undefined;
  reason: string;
}

// 🧩 Component

/**
 * Renders the live region saying why rows cannot be picked.
 */
export function QueryMenuReason(
  properties: Readonly<QueryMenuReasonProperties>,
): ReactNode {
  const {
    className = "text-muted-foreground border-b px-3 py-1.5 text-sm",
    reason,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  // Always mounted: screen readers skip a region that arrives with its text.
  return (
    <p
      className={reason ? className : "sr-only"}
      role="status"
    >
      {reason}
    </p>
  );
}
