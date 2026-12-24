import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { DrawWriteService } from "./draw-write.service";

/**
 * NestJS module providing DrawWriteService. Exports {@link DrawWriteService}.
 */
@Module({
  controllers: [],
  exports: [DrawWriteService],
  imports: [MeanderawDatabaseModule],
  providers: [DrawWriteService],
})
export class DrawWriteModule {}
