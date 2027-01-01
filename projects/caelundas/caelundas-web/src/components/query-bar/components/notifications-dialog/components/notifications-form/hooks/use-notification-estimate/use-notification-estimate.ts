import { skipToken, useQuery } from "@tanstack/react-query";

import { NotificationEstimateDocument } from "../../../../../../../../graphql/generated/operations";
import { queryApi } from "../../../../../../../calendar-frame/events-api.constants";

import type {
  UseNotificationEstimateParameters,
  UseNotificationEstimateResult,
} from "./use-notification-estimate.types";

// 🧩 Hook

/**
 * Asks how many notifications a query would send in its first 30 days from now on.
 */
export function useNotificationEstimate(
  parameters: Readonly<UseNotificationEstimateParameters>,
): UseNotificationEstimateResult {
  const { filtering, moments } = parameters;

  // 🪝 Hooks
  const { data, isError, isLoading } = useQuery({
    queryFn:
      filtering === undefined || moments.length === 0
        ? skipToken
        : async ({ signal }) =>
            queryApi(
              NotificationEstimateDocument,
              { filtering, moments },
              { signal },
            ),
    queryKey: ["notificationEstimate", filtering, moments],
  });

  // 🏗 Setup
  const count = data?.notificationEstimate;
  let estimate: string | undefined;

  if (isLoading) estimate = "Counting the notifications to expect…";
  if (isError) estimate = "The notifications to expect could not be counted.";

  if (count !== undefined) {
    estimate = `About ${count.toLocaleString("en-US")} ${count === 1 ? "notification" : "notifications"} in the first 30 days.`;
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { estimate };
}
