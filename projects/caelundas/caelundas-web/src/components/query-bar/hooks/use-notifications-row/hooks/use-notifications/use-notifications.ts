import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  NotificationsDocument,
  SubscribeToNotificationsDocument,
  UnsubscribeFromNotificationsDocument,
} from "../../../../../../graphql/generated/operations";
import { queryApi } from "../../../../../calendar-frame/events-api.constants";
import { formatCalendarDate } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import { usePushBrowser } from "./hooks/use-push-browser/use-push-browser";
import {
  NOTIFICATION_ZONE,
  NOTIFICATIONS_KEY,
} from "./use-notifications.constants";

import type { NotificationsQuery } from "../../../../../../graphql/generated/operations";
import type {
  NotificationChange,
  UseNotificationsResult,
} from "./use-notifications.types";

// 🧩 Hook

/**
 * Reads the one query this browser is notified of, which the server keeps by the browser's push address alone.
 */
export function useNotifications(): UseNotificationsResult {
  // 🪝 Hooks
  const client = useQueryClient();
  const { isSignedWith, readEndpoint, subscribe, support, unsubscribe } =
    usePushBrowser();
  const { data, isLoading } = useQuery({
    enabled: support !== "none",
    queryFn: async ({ signal }) => {
      const { notifications } = await queryApi(
        NotificationsDocument,
        { endpoint: await readEndpoint() },
        { signal },
      );

      // An address made with an earlier server key takes nothing any more.
      return (await isSignedWith(notifications.publicKey ?? null))
        ? { notifications }
        : { notifications: { ...notifications, subscription: null } };
    },
    queryKey: NOTIFICATIONS_KEY,
  });

  // 🏗 Setup
  const { publicKey = null, subscription = null } = data?.notifications ?? {};
  const today = formatCalendarDate(new Date(), NOTIFICATION_ZONE);
  const keep = (
    next: NotificationsQuery["notifications"]["subscription"],
  ): void => {
    client.setQueryData<NotificationsQuery>(NOTIFICATIONS_KEY, {
      notifications: { publicKey, subscription: next },
    });
  };

  // 💪 Handlers
  const change = useMutation({
    mutationFn: async ({ request }: NotificationChange) => {
      if (request === null) {
        const endpoint = await readEndpoint();

        if (endpoint !== null) {
          await queryApi(UnsubscribeFromNotificationsDocument, { endpoint });
        }

        await unsubscribe();

        return null;
      }

      const address = await subscribe(publicKey ?? "");
      const { subscribeToNotifications } = await queryApi(
        SubscribeToNotificationsDocument,
        {
          subscription: { ...address, ...request },
        },
      );

      return subscribeToNotifications;
    },
    // Not told to `mutate`, which forgets the caller once another change is asked for.
    onSuccess: (next, { onDone }) => {
      keep(next);
      onDone?.();
    },
    // One at a time, so that the last change asked for is the one kept.
    scope: { id: "notifications" },
  });

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    error: change.error,
    isLoading,
    isOffered: publicKey !== null,
    isOn: subscription !== null && (subscription.lastDay ?? today) >= today,
    pending: change.isPending ? change.variables.request : undefined,
    subscription,
    support,
    turnOff: () => {
      change.mutate({ request: null });
    },
    turnOn: (request, onDone) => {
      change.mutate({ onDone, request });
    },
  };
}
