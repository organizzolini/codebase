import { Module } from "@nestjs/common";

import { EnumerationModule } from "../../../../../../../enumeration/enumeration.module";

import { DrawPoolService } from "./draw-pool.service";
import { DrawWorkerModule } from "./modules/draw-worker/draw-worker.module";

/**
 * NestJS module providing DrawPoolService. Exports {@link DrawPoolService}.
 */
@Module({
  controllers: [],
  exports: [DrawPoolService],
  imports: [DrawWorkerModule, EnumerationModule],
  providers: [DrawPoolService],
})
export class DrawPoolModule {}
