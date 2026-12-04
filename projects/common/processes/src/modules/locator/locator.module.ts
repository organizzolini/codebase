import { Module } from "@nestjs/common";

import { LocatorService } from "./locator.service";

/** Provides the service that finds commands on `PATH` and reports the platform. */
@Module({
  controllers: [],
  exports: [LocatorService],
  imports: [],
  providers: [LocatorService],
})
export class LocatorModule {}
