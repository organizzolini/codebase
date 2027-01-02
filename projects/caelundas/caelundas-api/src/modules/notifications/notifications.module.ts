import { Module } from "@nestjs/common";

import { NotificationDeliveryModule } from "./modules/notification-delivery/notification-delivery.module";
import { NotificationMessageModule } from "./modules/notification-message/notification-message.module";
import { NotificationQueryModule } from "./modules/notification-query/notification-query.module";
import { NotificationScheduleModule } from "./modules/notification-schedule/notification-schedule.module";
import { PushSubscriptionsModule } from "./modules/push-subscriptions/push-subscriptions.module";
import { NotificationsResolver } from "./notifications.resolver";
import { NotificationsService } from "./notifications.service";

/**
 * Notifications module: notifies browsers, by push, of the events of the one
 * query each subscribed to.
 */
@Module({
  controllers: [],
  exports: [NotificationsService],
  imports: [
    NotificationDeliveryModule,
    NotificationMessageModule,
    NotificationQueryModule,
    NotificationScheduleModule,
    PushSubscriptionsModule,
  ],
  providers: [NotificationsResolver, NotificationsService],
})
export class NotificationsModule {}
