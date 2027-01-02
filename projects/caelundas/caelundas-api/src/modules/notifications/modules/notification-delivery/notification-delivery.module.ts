import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { NotificationDeliveryService } from "./notification-delivery.service";

/**
 * Notification delivery module: sends notifications through the push services.
 */
@Module({
  controllers: [],
  exports: [NotificationDeliveryService],
  imports: [LoggerModule],
  providers: [NotificationDeliveryService],
})
export class NotificationDeliveryModule {}
