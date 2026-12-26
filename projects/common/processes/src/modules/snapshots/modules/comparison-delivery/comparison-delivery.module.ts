import { Module } from "@nestjs/common";

import { ComparisonDeliveryService } from "./comparison-delivery.service";

/**
 * Comparison delivery module: checks where a report goes and delivers it.
 */
@Module({
  controllers: [],
  exports: [ComparisonDeliveryService],
  imports: [],
  providers: [ComparisonDeliveryService],
})
export class ComparisonDeliveryModule {}
