import { HttpResponse } from "msw";

import {
  NotificationEstimateDocument,
  NotificationsDocument,
  SubscribeToNotificationsDocument,
  UnsubscribeFromNotificationsDocument,
} from "../../src/graphql/generated/operations";

import { caelundasApi, serveCaelundasApi } from "./caelundas-api";

import type {
  NotificationSubscriptionFieldsFragment,
  NotificationSubscriptionInput,
} from "../../src/graphql/generated/operations";

/** What the notifications API was sent. */
export interface NotificationsApi {
  subscribed: NotificationSubscriptionInput[];
  unsubscribed: string[];
}

/**
 * Serves the notifications API, holding one subscription and answering a new one with fixed days.
 */
export function serveNotificationsApi({
  estimate = 42,
  publicKey = "server-key",
  refusal,
  subscription = null,
}: Readonly<{
  estimate?: number;
  publicKey?: null | string;
  /** Why the API takes no subscription. */
  refusal?: string;
  subscription?: NotificationSubscriptionFieldsFragment | null;
}> = {}): NotificationsApi {
  const sent: NotificationsApi = { subscribed: [], unsubscribed: [] };

  serveCaelundasApi(
    caelundasApi.query(NotificationsDocument, ({ variables }) =>
      HttpResponse.json({
        data: {
          notifications: {
            publicKey,
            subscription: variables.endpoint ? subscription : null,
          },
        },
      }),
    ),
    caelundasApi.query(NotificationEstimateDocument, () =>
      HttpResponse.json({ data: { notificationEstimate: estimate } }),
    ),
    caelundasApi.mutation(SubscribeToNotificationsDocument, ({ variables }) => {
      if (refusal !== undefined) {
        return HttpResponse.json({ errors: [{ message: refusal }] });
      }

      const { link, moments, summaryTime, summaryZone } =
        variables.subscription;

      sent.subscribed.push(variables.subscription);

      return HttpResponse.json({
        data: {
          subscribeToNotifications: {
            firstDay: "2027-01-01",
            lastDay: "2027-02-28",
            link,
            moments,
            summaryTime: summaryTime ?? null,
            summaryZone: summaryZone ?? null,
          },
        },
      });
    }),
    caelundasApi.mutation(
      UnsubscribeFromNotificationsDocument,
      ({ variables }) => {
        sent.unsubscribed.push(variables.endpoint);

        return HttpResponse.json({
          data: { unsubscribeFromNotifications: true },
        });
      },
    ),
  );

  return sent;
}
