import { Button } from "@codebase/presentation";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LevelPageStrip component.
 */
export interface LevelPageStripProperties {
  className?: string;
  onPageChange: (page: number) => void;
  page: number;
  size: number;
  /** Absent until the level has been read. */
  total: number | undefined;
}

// 🧩 Component

/**
 * Renders the page of an opened heading, its last page and its total, with a step to the page before or after.
 */
export function LevelPageStrip(
  properties: Readonly<LevelPageStripProperties>,
): ReactNode {
  const { className, onPageChange, page, size, total } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const last = Math.max(1, Math.ceil((total ?? 0) / size));

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (total === undefined) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="level-page-strip"
    >
      <Button
        aria-label="Previous page of this heading"
        disabled={page <= 1}
        onClick={() => {
          onPageChange(page - 1);
        }}
        size="sm"
        variant="outline"
      >
        ‹
      </Button>
      <span>{`Page ${page} of ${last} (${total} total)`}</span>
      <Button
        aria-label="Next page of this heading"
        disabled={page >= last}
        onClick={() => {
          onPageChange(page + 1);
        }}
        size="sm"
        variant="outline"
      >
        ›
      </Button>
    </div>
  );
}
