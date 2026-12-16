import { Module } from "@nestjs/common";

import { CodometerInterfaceService } from "./codometer-interface.service";

/**
 * Empty on purpose: it only provides `CodometerInterfaceService`, which the
 * conformetry template requires of every project.
 */
@Module({
  controllers: [],
  exports: [CodometerInterfaceService],
  imports: [],
  providers: [CodometerInterfaceService],
})
export class CodometerInterfaceModule {}
