import { Module } from "@nestjs/common";

import { ZonedDaysService } from "./zoned-days.service";

/**
 * Zoned days module: resolves local day boundaries and day stepping in a timezone.
 */
@Module({
  controllers: [],
  exports: [ZonedDaysService],
  imports: [],
  providers: [ZonedDaysService],
})
export class ZonedDaysModule {}
