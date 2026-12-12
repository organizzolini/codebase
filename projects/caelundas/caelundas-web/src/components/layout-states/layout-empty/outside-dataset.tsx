import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@codebase/presentation";

import { useOutsideDataset } from "../../../hooks/layout-states/use-outside-dataset/use-outside-dataset";

import { SURFACE_CLASS_NAMES } from "./layout-empty.constants";

import type { EventsDataset } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The data's dates, the nearest of them, and the jump target.
 */
export interface OutsideDatasetProperties {
  className?: string;
  dataset: EventsDataset;
  jumpTo: Date;
  onJump: (date: Date) => void;
}

// 🧩 Component

/**
 * Names the dates the data covers and offers to jump to the nearest of them.
 */
export function OutsideDataset(
  properties: Readonly<OutsideDatasetProperties>,
): ReactNode {
  const { className, dataset, jumpTo, onJump } = properties;

  // 🪝 Hooks
  const { formatDate } = useOutsideDataset(dataset.timezone);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="outside-dataset"
      style={{ display: "contents" }}
    >
      <Empty
        className={`${SURFACE_CLASS_NAMES.emptyCard} pointer-events-auto max-w-md border shadow-sm`}
      >
        <EmptyHeader>
          <EmptyTitle>Outside the data</EmptyTitle>
          <EmptyDescription>
            {`Events run from ${formatDate(dataset.start)} to ${formatDate(dataset.end)}.`}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            onClick={() => {
              onJump(jumpTo);
            }}
          >
            {`Go to ${formatDate(jumpTo)}`}
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
