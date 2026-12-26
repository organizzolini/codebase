import { Module } from "@nestjs/common";

import { DescribePartsService } from "./describe-parts.service";

/**
 * Describe parts module: a coinage described by its parts.
 */
@Module({
  controllers: [],
  exports: [DescribePartsService],
  imports: [],
  providers: [DescribePartsService],
})
export class DescribePartsModule {}
