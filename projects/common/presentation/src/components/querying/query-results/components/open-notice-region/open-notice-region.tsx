import type { OpenNotice } from "../../../query-link/hooks/use-open-paths/use-open-paths.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the OpenNoticeRegion component.
 */
export interface OpenNoticeRegionProperties {
  className?: string;
  /** From `useOpenPaths`. */
  notice: OpenNotice | undefined;
}

// 🧩 Component

/**
 * Renders why not every heading could open, where a reader sees it and hears it.
 */
export function OpenNoticeRegion(
  properties: Readonly<OpenNoticeRegionProperties>,
): ReactNode {
  // Fixed, so that it shows however far down the refusal happened.
  const {
    className = "pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center",
    notice,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  // Always drawn, and its words redrawn each time, so that each is announced.
  return (
    <div
      className={className}
      data-testid="open-notice-region"
      role="status"
    >
      {notice === undefined ? null : (
        <p
          key={notice.key}
          className="rounded-md border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md"
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}
