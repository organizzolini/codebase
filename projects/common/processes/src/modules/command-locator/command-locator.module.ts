import { Module } from "@nestjs/common";

import { CommandLocatorService } from "./command-locator.service";

/** Provides the service that finds commands on `PATH` and reports the platform. */
@Module({
  controllers: [],
  exports: [CommandLocatorService],
  imports: [],
  providers: [CommandLocatorService],
})
export class CommandLocatorModule {}
