import { Injectable } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import moment from "moment-timezone";

import { LoggerService } from "@codebase/observability";

import { NotificationDeliveryService } from "../notification-delivery/notification-delivery.service";
import { NotificationMessageService } from "../notification-message/notification-message.service";
import { NOTIFICATION_ZONE } from "../notification-query/notification-query.constants";
import { NotificationQueryService } from "../notification-query/notification-query.service";
import { PushSubscriptionsService } from "../push-subscriptions/push-subscriptions.service";

import {
  CONCURRENT_PUSHES,
  LATEST_MILLISECONDS,
  WARNING_HOUR,
  WARNINGS,
} from "./notification-schedule.constants";

import type { Delivery } from "../notification-delivery/notification-delivery.types";
import type {
  PushNotification,
  RangeWarning,
} from "../notification-message/notification-message.types";
import type {
  NotificationRange,
  NotificationWindow,
} from "../notification-query/notification-query.types";
import type { ClaimedSubscription } from "../push-subscriptions/push-subscriptions.types";
import type { ClaimedGroup } from "./notification-schedule.types";

/**
 * Sends each subscription, every minute, the moments of its query since the
 * last, and warns when its days are about to start or run out.
 */
@Injectable()
export class NotificationScheduleService {
  // 🏗 Dependency Injection

  constructor(
    private readonly notificationDeliveryService: NotificationDeliveryService,
    private readonly notificationMessageService: NotificationMessageService,
    private readonly notificationQueryService: NotificationQueryService,
    private readonly pushSubscriptionsService: PushSubscriptionsService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(NotificationScheduleService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Sends a subscription what is due, until its push service stops taking it. */
  private async deliver(
    subscription: ClaimedSubscription,
    notifications: readonly PushNotification[],
  ): Promise<Delivery> {
    for (const notification of notifications) {
      const delivery = await this.notificationDeliveryService.send(
        subscription,
        notification,
      );

      if (delivery === "gone" || delivery === "later") return delivery;
    }

    return "sent";
  }

  /** The subscriptions that share a key, each group with its first. */
  private group(
    claimed: readonly ClaimedSubscription[],
    toKey: (subscription: ClaimedSubscription) => string,
  ): ClaimedGroup[] {
    const groups = new Map<string, ClaimedGroup>();

    for (const subscription of claimed) {
      const key = toKey(subscription);
      const group = groups.get(key);

      if (group === undefined) groups.set(key, [subscription]);
      else group.push(subscription);
    }

    return [...groups.values()];
  }

  /** The warnings of a range that fall due in the window. */
  private listWarnings(
    range: NotificationRange,
    { from, to }: NotificationWindow,
  ): RangeWarning[] {
    return WARNINGS.flatMap(({ day, daysBefore, warning }) => {
      const edge = range[day];

      if (edge === null) return [];

      const due = moment
        .tz(edge, NOTIFICATION_ZONE)
        .subtract(daysBefore, "days")
        .hour(WARNING_HOUR);
      // A short range would be said to end before it starts.
      const isEarly =
        day === "lastDay" &&
        range.firstDay !== null &&
        due.format("YYYY-MM-DD") < range.firstDay;

      return !isEarly && due.isAfter(from) && due.isSameOrBefore(to)
        ? [warning]
        : [];
    });
  }

  /** Logs a group's failure, and gives back those not settled before it. */
  private async recover(
    group: ClaimedGroup,
    now: Date,
    error: unknown,
  ): Promise<void> {
    this.logger.error(
      "📪 Failed sending a query's notifications",
      error instanceof Error ? error.stack : undefined,
    );
    await this.pushSubscriptionsService.release(
      group.map(({ id }) => id),
      now,
    );
  }

  /** Sends subscriptions their warnings and the same events, and settles each. */
  private async sendGroup(
    group: ClaimedGroup,
    window: NotificationWindow,
    hasEvents: boolean,
  ): Promise<void> {
    const [first, ...others] = hasEvents
      ? await this.notificationQueryService.findMoments(group[0], window)
      : [];

    for (let at = 0; at < group.length; at += CONCURRENT_PUSHES) {
      const settled: Record<Delivery, ClaimedSubscription[]> = {
        gone: [],
        later: [],
        refused: [],
        sent: [],
      };

      await Promise.all(
        group.slice(at, at + CONCURRENT_PUSHES).map(async (subscription) => {
          const warnings = this.listWarnings(subscription, window).map(
            (warning) =>
              this.notificationMessageService.warn(warning, subscription),
          );
          const events =
            first === undefined
              ? []
              : [
                  this.notificationMessageService.announce(
                    [first, ...others],
                    subscription.link,
                  ),
                ];
          const delivery = await this.deliver(subscription, [
            ...warnings,
            ...events,
          ]);

          settled[delivery].push(subscription);
        }),
      );
      await this.settle(settled, window.to);
    }
  }

  /** Keeps, gives back or forgets subscriptions by what became of their sends. */
  private async settle(
    { gone, later, sent }: Record<Delivery, readonly ClaimedSubscription[]>,
    now: Date,
  ): Promise<void> {
    // Kept first, so that a failure after it cannot have them sent to again.
    await this.pushSubscriptionsService.finish(
      sent.map(({ id }) => id),
      now,
    );
    await this.pushSubscriptionsService.release(
      later.map(({ id }) => id),
      now,
    );

    for (const { endpoint } of gone) {
      await this.pushSubscriptionsService.remove(endpoint);
    }
  }

  // 🌎 Public Methods

  /**
   * Sends every subscription what fell due, as each minute starts. What a
   * failure leaves claimed is claimed again once its claim runs out.
   */
  @Cron(CronExpression.EVERY_MINUTE, { waitForCompletion: true })
  public async tick(): Promise<void> {
    // Nothing can be sent without a key to sign with.
    if (this.notificationDeliveryService.publicKey === null) return;

    const to = moment().startOf("minute").toDate();

    await this.pushSubscriptionsService.removeExpired(to);
    const claimed = await this.pushSubscriptionsService.claim(to);
    const batches = this.group(claimed, ({ since }) => since.toISOString());

    for (const batch of batches) {
      const earliest = to.getTime() - LATEST_MILLISECONDS;
      const from = new Date(Math.max(batch[0].since.getTime(), earliest));
      // Most minutes have no event at all, which is cheap to ask.
      const hasEvents = await this.notificationQueryService.hasMoments({
        from,
        to,
      });
      const groups = hasEvents
        ? this.group(batch, ({ filtering, moments }) =>
            JSON.stringify([filtering, moments]),
          )
        : [batch];

      for (const group of groups) {
        try {
          await this.sendGroup(group, { from, to }, hasEvents);
        } catch (error) {
          await this.recover(group, to, error);
        }
      }
    }
  }
}
