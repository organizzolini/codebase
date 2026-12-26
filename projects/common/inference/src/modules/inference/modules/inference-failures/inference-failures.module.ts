import { Module } from "@nestjs/common";

import { InferenceFailuresService } from "./inference-failures.service";

/**
 * Provides the reading of a failed model call.
 */
@Module({
  controllers: [],
  exports: [InferenceFailuresService],
  imports: [],
  providers: [InferenceFailuresService],
})
export class InferenceFailuresModule {}
