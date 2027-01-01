import { BadRequestException, Injectable } from "@nestjs/common";
import moment from "moment-timezone";

import { NotificationDeliveryService } from "./modules/notification-delivery/notification-delivery.service";
import { NotificationMessageService } from "./modules/notification-message/notification-message.service";
import {
  ESTIMATE_DAYS,
  MAXIMUM_ESTIMATE,
  NOTIFICATION_ZONE,
} from "./modules/notification-query/notification-query.constants";
import { NotificationQueryService } from "./modules/notification-query/notification-query.service";
import {
  MOMENTS_SCHEMA,
  SUBSCRIPTION_SCHEMA,
} from "./modules/push-subscriptions/push-subscriptions.constants";
import { PushSubscriptionsService } from "./modules/push-subscriptions/push-subscriptions.service";

import type {
  NotificationQuery,
  NotificationWindow,
} from "./modules/notification-query/notification-query.types";
import type {
  NotificationsEntity,
  NotificationSubscriptionEntity,
  NotificationSubscriptionInput,
} from "./notifications.entities";
import type { GraphQLData } from "@codebase/interface";
import type { z } from "zod";

/**
 * Keeps the one query each browser is notified of, knowing the browser only by
 * the address its push service gave it.
 */
@Injectable()
export class NotificationsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly notificationDeliveryService: NotificationDeliveryService,
    private readonly notificationMessageService: NotificationMessageService,
    private readonly notificationQueryService: NotificationQueryService,
    private readonly pushSubscriptionsService: PushSubscriptionsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The days an estimate covers: the first a query is sent in, from now on. */
  private firstDays(firstDay: null | string): NotificationWindow {
    // A window starts after its `from`, and an event can be at midnight.
    const start = moment
      .tz(firstDay ?? undefined, NOTIFICATION_ZONE)
      .subtract(1, "millisecond");
    const from = moment.max(moment(), start);

    return {
      from: from.toDate(),
      to: from.clone().add(ESTIMATE_DAYS, "days").toDate(),
    };
  }

  /** The value within its schema, its problems as one refusal. */
  private validate<Schema extends z.ZodType>(
    schema: Schema,
    value: unknown,
  ): z.output<Schema> {
    const result = schema.safeParse(value);

    if (!result.success) {
      throw new BadRequestException(
        result.error.issues.map(({ message }) => message).join(" "),
      );
    }

    return result.data;
  }

  // 🌎 Public Methods

  /** How many notifications to expect of a query in its first days. */
  public async estimate({
    filtering,
    moments,
  }: NotificationQuery): Promise<number> {
    const query = {
      filtering,
      moments: this.validate(MOMENTS_SCHEMA, moments),
    };
    const { firstDay } =
      await this.notificationQueryService.readRange(filtering);

    return this.notificationQueryService.count(query, this.firstDays(firstDay));
  }

  /** The key to subscribe with, and the query the browser is notified of. */
  public async read(
    endpoint: null | string | undefined,
  ): Promise<GraphQLData<NotificationsEntity>> {
    const { publicKey } = this.notificationDeliveryService;

    return {
      publicKey,
      subscription:
        publicKey === null || !endpoint
          ? null
          : await this.pushSubscriptionsService.find(endpoint),
    };
  }

  /**
   * Notifies a browser of a query from now on, in place of any other. It is
   * told so at once, which proves that it can be.
   */
  public async subscribe({
    filtering,
    ...input
  }: GraphQLData<NotificationSubscriptionInput>): Promise<
    GraphQLData<NotificationSubscriptionEntity>
  > {
    const browser = this.validate(SUBSCRIPTION_SCHEMA, input);
    const range = await this.notificationQueryService.readRange(filtering);

    if (
      range.lastDay !== null &&
      range.lastDay < moment.tz(NOTIFICATION_ZONE).format("YYYY-MM-DD")
    ) {
      throw new BadRequestException("The query's dates are already over.");
    }

    if (
      range.firstDay !== null &&
      range.lastDay !== null &&
      range.firstDay > range.lastDay
    ) {
      throw new BadRequestException("The query's dates end before they start.");
    }

    if (!(await this.pushSubscriptionsService.canStore(browser.endpoint))) {
      throw new BadRequestException(
        "No more browsers can be notified right now. Try again another day.",
      );
    }

    // Asked directly, as another call would pass the depth limit.
    const expected = await this.notificationQueryService.count(
      { filtering, moments: browser.moments },
      this.firstDays(range.firstDay),
    );

    if (expected > MAXIMUM_ESTIMATE) {
      throw new BadRequestException(
        `The query would send about ${String(expected)} notifications in ${String(ESTIMATE_DAYS)} days, over the limit of ${String(MAXIMUM_ESTIMATE)}. Add filters to narrow it.`,
      );
    }

    const delivered = await this.notificationDeliveryService.send(
      browser,
      this.notificationMessageService.welcome({ ...range, link: browser.link }),
    );

    if (delivered !== "sent") {
      throw new BadRequestException(
        "This browser's push service did not take the notification. Try again.",
      );
    }

    return this.pushSubscriptionsService.save({
      ...browser,
      ...range,
      filtering,
    });
  }

  /** Forgets a browser; whether it was known. */
  public async unsubscribe(endpoint: string): Promise<boolean> {
    return this.pushSubscriptionsService.remove(endpoint);
  }
}
