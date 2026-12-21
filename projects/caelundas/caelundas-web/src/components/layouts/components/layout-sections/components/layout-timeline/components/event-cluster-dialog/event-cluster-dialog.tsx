import { useMemo } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@codebase/presentation";

import { EventRowList } from "../../../../../event-row-list/event-row-list";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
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
  const rows = useMemo(
    () => (members ?? []).map((record) => ({ record })),
    [members],
  );

  // 🏗 Setup

  // 💪 Handlers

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
          <EventRowList
            className="contents"
            label={title}
            listClassName="h-96 max-h-[60dvh]"
            rows={rows}
            timeZone={timeZone}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
