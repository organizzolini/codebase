import { Module } from "@nestjs/common";

import {
  CodeModule,
  DrawingModule,
  GeometryModule,
} from "@codebase/meanderaw-core";
import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { DrawIndexService } from "./draw-index.service";

/**
 * NestJS module providing DrawIndexService. Exports {@link DrawIndexService}.
 */
@Module({
  controllers: [],
  exports: [DrawIndexService],
  imports: [CodeModule, DrawingModule, GeometryModule, MeanderawDatabaseModule],
  providers: [DrawIndexService],
})
export class DrawIndexModule {}
