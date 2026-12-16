import {
  Button,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@codebase/presentation";

import { LayoutSkeleton } from "../../../../../../../layouts-skeleton/components/layout-skeleton/layout-skeleton";

import type { ChartsNoticeKind } from "../../layout-database-charts.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Why there is no chart, its error, and the retry handler.
 */
export interface ChartsNoticeProperties {
  className?: string;
  error: Error | undefined;
  kind: ChartsNoticeKind;
  onRetry: () => void;
}

// 🧩 Component

/**
 * Renders the bars while the metrics load, a failed read with a retry, or that there is no group to chart.
 */
export function ChartsNotice(
  properties: Readonly<ChartsNoticeProperties>,
): ReactNode {
  const { className, error, kind, onRetry } = properties;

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
      {kind === "loading" ? <LayoutSkeleton layout="charts" /> : null}
      {kind === "error" ? (
        <div
          className="flex flex-col items-start gap-2 p-4"
          role="alert"
        >
          <p>{error?.message ?? "The metrics could not be read"}</p>
          <Button
            onClick={onRetry}
            size="sm"
            variant="outline"
          >
            Retry
          </Button>
        </div>
      ) : null}
      {kind === "empty" ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Nothing to chart</EmptyTitle>
            <EmptyDescription>
              Group the events by a tag to chart each group.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : null}
    </div>
  );
}
