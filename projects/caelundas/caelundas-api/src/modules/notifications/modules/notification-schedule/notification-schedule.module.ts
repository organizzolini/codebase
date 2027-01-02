import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";

import { LoggerModule } from "@codebase/observability";

import { NotificationDeliveryModule } from "../notification-delivery/notification-delivery.module";
import { NotificationMessageModule } from "../notification-message/notification-message.module";
import { NotificationQueryModule } from "../notification-query/notification-query.module";
import { PushSubscriptionsModule } from "../push-subscriptions/push-subscriptions.module";

import { NotificationScheduleService } from "./notification-schedule.service";

/**
 * Notification schedule module: sends what falls due each minute.
 */
@Module({
  controllers: [],
  exports: [NotificationScheduleService],
  imports: [
    LoggerModule,
    NotificationDeliveryModule,
    NotificationMessageModule,
    NotificationQueryModule,
    PushSubscriptionsModule,
    ScheduleModule.forRoot(),
  ],
  providers: [NotificationScheduleService],
})
export class NotificationScheduleModule {}
