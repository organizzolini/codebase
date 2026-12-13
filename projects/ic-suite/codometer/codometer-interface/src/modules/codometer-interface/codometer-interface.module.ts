import { Module } from "@nestjs/common";

import { CodometerInterfaceService } from "./codometer-interface.service";

/**
 * TODO: Document the codometerCore module.
 */
@Module({
  controllers: [],
  exports: [CodometerInterfaceService],
  imports: [],
  providers: [CodometerInterfaceService],
})
export class CodometerInterfaceModule {}
