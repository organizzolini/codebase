import { Module } from "@nestjs/common";

import { CallableDepthService } from "./callable-depth.service";
import { CallablePathsModule } from "./modules/callable-paths/callable-paths.module";

/**
 * Provides the depth measurement of each callable.
 */
@Module({
  controllers: [],
  exports: [CallableDepthService, CallablePathsModule],
  imports: [CallablePathsModule],
  providers: [CallableDepthService],
})
export class CallableDepthModule {}
