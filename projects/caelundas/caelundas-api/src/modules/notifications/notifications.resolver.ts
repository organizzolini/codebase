import {
  Args as Arguments,
  Int,
  Mutation,
  Query,
  Resolver,
} from "@nestjs/graphql";

import { FilteringInput } from "@codebase/interface";

import {
  NotificationMoment,
  NotificationsEntity,
  NotificationSubscriptionEntity,
  NotificationSubscriptionInput,
} from "./notifications.entities";
import { NotificationsService } from "./notifications.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the one query a browser is notified of.
 */
@Resolver()
export class NotificationsResolver {
  // 🏗 Dependency Injection

  constructor(private readonly notificationsService: NotificationsService) {}

  // 🔎 Queries

  /** How many notifications a query would send. */
  @Query(() => Int, {
    description:
      "How many notifications a query would send in its first 30 days from now on, moments in one minute sharing one.",
    name: "notificationEstimate",
  })
  public async estimate(
    @Arguments("filtering", { type: () => FilteringInput })
    filtering: GraphQLData<FilteringInput>,
    @Arguments("moments", { type: () => [NotificationMoment] })
    moments: NotificationMoment[],
  ): Promise<number> {
    return this.notificationsService.estimate({ filtering, moments });
  }

  /** The key to subscribe with, and what a browser is notified of. */
  @Query(() => NotificationsEntity, {
    description:
      "The key to subscribe with, and the query a browser is notified of.",
    name: "notifications",
  })
  public async find(
    @Arguments("endpoint", {
      description: "The address of the browser at its push service.",
      nullable: true,
      type: () => String,
    })
    endpoint?: null | string,
  ): Promise<GraphQLData<NotificationsEntity>> {
    return this.notificationsService.read(endpoint);
  }

  // 🖋️ Mutations

  /** Notifies a browser of a query. */
  @Mutation(() => NotificationSubscriptionEntity, {
    description:
      "Notifies a browser of a query, in place of any other, and sends it a first notification.",
    name: "subscribeToNotifications",
  })
  public async subscribe(
    @Arguments("subscription", { type: () => NotificationSubscriptionInput })
    subscription: GraphQLData<NotificationSubscriptionInput>,
  ): Promise<GraphQLData<NotificationSubscriptionEntity>> {
    return this.notificationsService.subscribe(subscription);
  }

  /** Forgets a browser. */
  @Mutation(() => Boolean, {
    description: "Forgets a browser and its query; whether it was known.",
    name: "unsubscribeFromNotifications",
  })
  public async unsubscribe(
    @Arguments("endpoint", { type: () => String }) endpoint: string,
  ): Promise<boolean> {
    return this.notificationsService.unsubscribe(endpoint);
  }

  // 🔗 Relations
}
