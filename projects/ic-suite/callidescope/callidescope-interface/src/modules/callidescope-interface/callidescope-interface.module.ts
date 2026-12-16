import { Module } from "@nestjs/common";

import { CallidescopeInterfaceService } from "./callidescope-interface.service";

/**
 * TODO: Document the callidescopeCore module.
 */
@Module({
  controllers: [],
  exports: [CallidescopeInterfaceService],
  imports: [],
  providers: [CallidescopeInterfaceService],
})
export class CallidescopeInterfaceModule {}
