import { Module } from "@nestjs/common";

import { DivisorsService } from "./divisors.service";

/**
 * Hosts the divisor arithmetic that the number attributes are computed from.
 */
@Module({
  controllers: [],
  exports: [DivisorsService],
  imports: [],
  providers: [DivisorsService],
})
export class DivisorsModule {}
