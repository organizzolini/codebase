import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@codebase/presentation";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Where the notice is styled.
 */
export interface ChartsNoticeProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders that there is no group to chart.
 */
export function ChartsNotice(
  properties: Readonly<ChartsNoticeProperties>,
): ReactNode {
  const { className } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="charts-notice"
    >
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Nothing to chart</EmptyTitle>
          <EmptyDescription>
            Group the events by an attribute to chart each group.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}
