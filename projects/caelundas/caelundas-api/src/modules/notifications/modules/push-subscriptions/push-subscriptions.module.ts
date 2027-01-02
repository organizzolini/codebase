import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { PushSubscription } from "@codebase/caelundas-db";

import { PushSubscriptionsService } from "./push-subscriptions.service";

/**
 * Push subscriptions module: stores the one query each browser is notified of.
 */
@Module({
  controllers: [],
  exports: [PushSubscriptionsService],
  imports: [TypeOrmModule.forFeature([PushSubscription])],
  providers: [PushSubscriptionsService],
})
export class PushSubscriptionsModule {}
