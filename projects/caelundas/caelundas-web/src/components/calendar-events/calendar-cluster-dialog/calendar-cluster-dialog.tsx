import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@codebase/presentation";

import { useClusterRows } from "../../../hooks/events/use-cluster-rows/use-cluster-rows";
import { VirtualList } from "../../calendar-display/virtual-list/virtual-list";
import { CalendarEventRow } from "../calendar-event-row/calendar-event-row";

import type { CalendarEventRecord } from "../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The cluster's events, its title, and the close handler.
 */
export interface CalendarClusterDialogProperties {
  className?: string;
  /**
   * The events behind the cluster; the dialog is closed without them.
   */
  members: readonly CalendarEventRecord[] | undefined;
  onClose: () => void;
  timeZone: string;
  /**
   * What the cluster is called: its count and kind.
   */
  title: string;
}

// 🧩 Component

/**
 * Renders the events a cluster stands for, in order of start, as a list that
 * draws only the rows on screen.
 */
export function CalendarClusterDialog(
  properties: Readonly<CalendarClusterDialogProperties>,
): ReactNode {
  const { className, members, onClose, timeZone, title } = properties;

  // 🪝 Hooks
  const { getEventRowKey, getRowHeight } = useClusterRows();

  // 🏗 Setup

  // 💪 Handlers
  const renderRow = (record: CalendarEventRecord): ReactNode => (
    <CalendarEventRow
      className="h-full"
      record={record}
      timeZone={timeZone}
    />
  );

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-cluster-dialog"
    >
      <Dialog
        onOpenChange={(open) => {
          if (!open) {
            onClose();
          }
        }}
        open={members !== undefined}
      >
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              The events that run together here, in order of start.
            </DialogDescription>
          </DialogHeader>
          <VirtualList
            className="h-96 max-h-[60dvh]"
            getRowHeight={getRowHeight}
            getRowKey={getEventRowKey}
            label={title}
            renderRow={renderRow}
            rows={members ?? []}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
