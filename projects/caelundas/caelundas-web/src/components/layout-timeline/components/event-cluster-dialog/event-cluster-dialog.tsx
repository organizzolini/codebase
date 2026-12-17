import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@codebase/presentation";

import { EventRow } from "../../../layouts/components/event-row/event-row";
import { VirtualList } from "../../../layouts/components/virtual-list/virtual-list";

import { useClusterRows } from "./hooks/use-cluster-rows/use-cluster-rows";

import type { CalendarEventRecord } from "../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The cluster's events, its title, and the close handler.
 */
export interface EventClusterDialogProperties {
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
export function EventClusterDialog(
  properties: Readonly<EventClusterDialogProperties>,
): ReactNode {
  const { className, members, onClose, timeZone, title } = properties;

  // 🪝 Hooks
  const { getRowHeight, getRowKey } = useClusterRows();

  // 🏗 Setup

  // 💪 Handlers
  const renderRow = (record: CalendarEventRecord): ReactNode => (
    <EventRow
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
      data-testid="event-cluster-dialog"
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
            getRowKey={getRowKey}
            label={title}
            renderRow={renderRow}
            rows={members ?? []}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
