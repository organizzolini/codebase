import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@codebase/presentation";

import { useNotifications } from "../../hooks/use-notifications/use-notifications";

import { CurrentNotifications } from "./components/current-notifications/current-notifications";
import { NotificationsForm } from "./components/notifications-form/notifications-form";
import { NotificationsNotice } from "./components/notifications-notice/notifications-notice";
import { useNotificationQuery } from "./hooks/use-notification-query/use-notification-query";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Whether the dialog is open, and how it closes.
 */
export interface NotificationsDialogProperties {
  className?: string;
  isOpen: boolean;
  onClose: () => void;
}

// 🧩 Component

/**
 * Renders the dialog that turns notifications of the page's query on, extends them, and turns them off.
 */
export function NotificationsDialog(
  properties: Readonly<NotificationsDialogProperties>,
): ReactNode {
  const { className, isOpen, onClose } = properties;

  // 🪝 Hooks
  const {
    clearError,
    error,
    isOffered,
    isOn,
    isPending,
    subscription,
    support,
    turnOff,
    turnOn,
  } = useNotifications();
  const query = useNotificationQuery();

  // 🏗 Setup
  const isReady = isOffered && support === "ready";
  const isCurrent = subscription !== null && query.isCurrent(subscription);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="notifications-dialog"
    >
      <Dialog
        onOpenChange={(next) => {
          if (next) return;

          // It would be read as being of the query the dialog opens on next.
          clearError();
          onClose();
        }}
        open={isOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Notifications</DialogTitle>
            <DialogDescription>
              Be notified of a query&apos;s events in this browser, even with
              the calendar closed. No account is needed: only the query, this
              browser&apos;s push address and the time and time zone of a daily
              summary are kept, until you turn them off.
            </DialogDescription>
          </DialogHeader>
          {!isReady && (
            <NotificationsNotice
              isOffered={isOffered}
              support={support}
            />
          )}
          {subscription !== null && (
            <CurrentNotifications
              className="flex flex-col gap-3"
              extensions={query.listExtensions(subscription)}
              isOn={isOn}
              isPending={isPending}
              onExtend={(request) => {
                turnOn(request, () => {
                  // The page's own query keeps pace with the subscribed one.
                  if (isCurrent) query.openLink(request.link);
                });
              }}
              subscription={subscription}
              turnOff={turnOff}
            />
          )}
          {isReady && (
            <NotificationsForm
              // Drawn afresh for another subscription, whose choices it starts from.
              key={subscription?.link}
              className="flex flex-col gap-3 border-t pt-4"
              filtering={query.filtering}
              isCurrent={isCurrent}
              isPending={isPending}
              link={query.link}
              subscription={subscription}
              turnOn={turnOn}
            />
          )}
          {error !== null && (
            <p
              className="text-destructive"
              role="alert"
            >
              {error.message}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
