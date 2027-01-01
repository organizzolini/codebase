import { useId, useState } from "react";

import { Checkbox, Input } from "@codebase/presentation";

import { DEFAULT_SUMMARY_TIME } from "./daily-summary.constants";

import type { UseNotificationChoiceResult } from "../../hooks/use-notification-choice/use-notification-choice.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The daily summary's time and zone, and how to change them.
 */
export interface DailySummaryProperties extends Pick<
  UseNotificationChoiceResult,
  "onSummaryTime" | "summaryTime" | "summaryZone"
> {
  className?: string;
}

// 🧩 Component

/**
 * Renders whether to be sent a daily summary of the query's ongoing events, and at what time.
 */
export function DailySummary(
  properties: Readonly<DailySummaryProperties>,
): ReactNode {
  const { className, onSummaryTime, summaryTime, summaryZone } = properties;

  // 🪝 Hooks
  const id = useId();
  const [firstTime] = useState(summaryTime ?? DEFAULT_SUMMARY_TIME);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="daily-summary"
    >
      <div className="flex items-center gap-2">
        <Checkbox
          checked={summaryTime !== null}
          id={id}
          onCheckedChange={(isTicked) => {
            onSummaryTime(isTicked ? firstTime : null);
          }}
        />
        <label htmlFor={id}>
          Send me a daily summary of its ongoing events
        </label>
      </div>
      {summaryTime !== null && (
        <>
          <label className="flex items-center gap-2 pl-6">
            at
            <Input
              className="w-auto dark:scheme-dark"
              onChange={({ target }) => {
                onSummaryTime(target.value);
              }}
              type="time"
              value={summaryTime}
            />
            {summaryZone} time
          </label>
          <p className="pl-6 text-muted-foreground">
            It tells how long each has been going and how long until it ends.
            Days with nothing ongoing have none.
          </p>
        </>
      )}
    </div>
  );
}
