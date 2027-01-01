import { Button, Checkbox } from "@codebase/presentation";

import { DailySummary } from "./components/daily-summary/daily-summary";
import { useNotificationChoice } from "./hooks/use-notification-choice/use-notification-choice";
import { useNotificationEstimate } from "./hooks/use-notification-estimate/use-notification-estimate";
import { NOTIFICATION_MOMENTS } from "./notifications-form.constants";

import type { NotificationSubscriptionFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { UseNotificationsResult } from "../../../../hooks/use-notifications/use-notifications.types";
import type { UseNotificationQueryResult } from "../../hooks/use-notification-query/use-notification-query.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The page's query, and what this browser is notified of already.
 */
export interface NotificationsFormProperties
  extends
    Pick<UseNotificationQueryResult, "filtering" | "link">,
    Pick<UseNotificationsResult, "isPending" | "turnOn"> {
  className?: string;
  /** Whether the subscription is of the page's own query. */
  isCurrent: boolean;
  subscription: NotificationSubscriptionFieldsFragment | null;
}

// 🧩 Component

/**
 * Renders what of the page's query to be notified of, how often that is, and the button that turns it on.
 */
export function NotificationsForm(
  properties: Readonly<NotificationsFormProperties>,
): ReactNode {
  const { className, filtering, isCurrent, isPending, link } = properties;
  const { subscription, turnOn } = properties;

  // 🪝 Hooks
  const {
    action,
    isIdle,
    moments,
    onSummaryTime,
    onToggle,
    summaryTime,
    summaryZone,
  } = useNotificationChoice({ isCurrent, subscription });
  const { estimate } = useNotificationEstimate({ filtering, moments });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (filtering === undefined) {
    return (
      <div
        className={className}
        data-testid="notifications-form"
      >
        Add a filter besides the dates to be notified of this query.
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="notifications-form"
    >
      <fieldset className="flex flex-col gap-2">
        <legend className="pb-2">
          Notify me when an event of the query on this page
        </legend>
        {NOTIFICATION_MOMENTS.map(({ label, moment }) => (
          <label
            key={moment}
            className="flex items-center gap-2"
          >
            <Checkbox
              checked={moments.includes(moment)}
              onCheckedChange={(isTicked) => {
                onToggle(moment, isTicked);
              }}
            />
            {label}
          </label>
        ))}
      </fieldset>
      {estimate !== undefined && (
        <p className="text-muted-foreground">{estimate}</p>
      )}
      <DailySummary
        className="flex flex-col gap-2"
        onSummaryTime={onSummaryTime}
        summaryTime={summaryTime}
        summaryZone={summaryZone}
      />
      {action === "Replace" && (
        <p>
          A browser is notified of one query, so the one on this page will
          replace the one above.
        </p>
      )}
      <Button
        className="self-start"
        disabled={isPending || isIdle}
        onClick={() => {
          turnOn({ filtering, link, moments, summaryTime, summaryZone });
        }}
      >
        {action}
      </Button>
    </div>
  );
}
