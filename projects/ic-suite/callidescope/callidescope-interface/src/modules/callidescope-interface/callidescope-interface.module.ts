import { Module } from "@nestjs/common";

import { CallidescopeInterfaceService } from "./callidescope-interface.service";

/**
 * Empty on purpose: it only provides `CallidescopeInterfaceService`, which the
 * conformetry template requires of every project.
 */
@Module({
  controllers: [],
  exports: [CallidescopeInterfaceService],
  imports: [],
  providers: [CallidescopeInterfaceService],
})
export class CallidescopeInterfaceModule {}
