import { Module } from "@nestjs/common";

import { NotificationMessageService } from "./notification-message.service";

/**
 * Notification message module: writes what each notification says and opens.
 */
@Module({
  controllers: [],
  exports: [NotificationMessageService],
  imports: [],
  providers: [NotificationMessageService],
})
export class NotificationMessageModule {}
