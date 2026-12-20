import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { EnumerationModule } from "../../../../../enumeration/enumeration.module";

import { DrawEnumerationService } from "./draw-enumeration.service";
import { DrawPoolModule } from "./modules/draw-pool/draw-pool.module";

/**
 * NestJS module providing DrawEnumerationService. Exports {@link DrawEnumerationService}.
 */
@Module({
  controllers: [],
  exports: [DrawEnumerationService],
  imports: [DrawPoolModule, EnumerationModule, MeanderawDatabaseModule],
  providers: [DrawEnumerationService],
})
export class DrawEnumerationModule {}
