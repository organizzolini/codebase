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

import type {
  PushNotification,
  RangeWarning,
} from "../notification-message/notification-message.types";
import type {
  NotificationRange,
  NotificationWindow,
} from "../notification-query/notification-query.types";
import type { ClaimedSubscription } from "../push-subscriptions/push-subscriptions.types";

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

  /** Sends a subscription what is due, and keeps, returns or forgets it. */
  private async deliver(
    subscription: ClaimedSubscription,
    notifications: readonly PushNotification[],
    now: Date,
  ): Promise<void> {
    for (const notification of notifications) {
      const delivery = await this.notificationDeliveryService.send(
        subscription,
        notification,
      );

      if (delivery === "gone") {
        await this.pushSubscriptionsService.remove(subscription.endpoint);
        return;
      }

      if (delivery === "later") {
        await this.pushSubscriptionsService.release(subscription, now);
        return;
      }
    }
  }

  /** Subscriptions to one query since one instant, which one read answers. */
  private groupByQuery(
    claimed: readonly ClaimedSubscription[],
  ): [ClaimedSubscription, ...ClaimedSubscription[]][] {
    const groups = new Map<
      string,
      [ClaimedSubscription, ...ClaimedSubscription[]]
    >();

    for (const subscription of claimed) {
      const { filtering, moments, since } = subscription;
      const key = JSON.stringify([filtering, moments, since]);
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

  /** Sends the subscriptions of one query all that fell due. */
  private async sendGroup(
    group: readonly [ClaimedSubscription, ...ClaimedSubscription[]],
    now: Date,
  ): Promise<void> {
    const [query] = group;
    const window = {
      from: new Date(
        Math.max(query.since.getTime(), now.getTime() - LATEST_MILLISECONDS),
      ),
      to: now,
    };
    // Most minutes have no event at all, which is cheap to ask.
    const [first, ...others] = (await this.notificationQueryService.hasMoments(
      window,
    ))
      ? await this.notificationQueryService.findMoments(query, window)
      : [];

    for (let at = 0; at < group.length; at += CONCURRENT_PUSHES) {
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

          await this.deliver(subscription, [...warnings, ...events], now);
        }),
      );
    }
  }

  // 🌎 Public Methods

  /** Sends every subscription what fell due, as each minute starts. */
  @Cron(CronExpression.EVERY_MINUTE, { waitForCompletion: true })
  public async tick(): Promise<void> {
    // Nothing can be sent without a key to sign with.
    if (this.notificationDeliveryService.publicKey === null) return;

    const minute = moment().startOf("minute").toDate();

    await this.pushSubscriptionsService.removeExpired(minute);
    const claimed = await this.pushSubscriptionsService.claim(minute);

    for (const group of this.groupByQuery(claimed)) {
      try {
        await this.sendGroup(group, minute);
      } catch (error) {
        this.logger.error(
          "📪 Failed reading the events of a subscription",
          error instanceof Error ? error.stack : undefined,
        );
        await Promise.all(
          group.map(async (subscription) =>
            this.pushSubscriptionsService.release(subscription, minute),
          ),
        );
      }
    }
  }
}
