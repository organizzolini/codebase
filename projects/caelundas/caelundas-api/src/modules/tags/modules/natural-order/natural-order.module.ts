import { Module } from "@nestjs/common";

import { NaturalOrderService } from "./natural-order.service";

/**
 * Natural order module: orders tag paths, a parent before its children and siblings by rank.
 */
@Module({
  controllers: [],
  exports: [NaturalOrderService],
  imports: [],
  providers: [NaturalOrderService],
})
export class NaturalOrderModule {}
