import { Module } from "@nestjs/common";

import { ProgressiveAspectService } from "./progressive-aspect.service";

/**
 * Builds the progressive aspect events the aspect detectors share. Exports
 * {@link ProgressiveAspectService}.
 */
@Module({
  controllers: [],
  exports: [ProgressiveAspectService],
  imports: [],
  providers: [ProgressiveAspectService],
})
export class ProgressiveAspectModule {}
