import { Module } from "@nestjs/common";

import { TreeAttachmentModule } from "./modules/tree-attachment/tree-attachment.module";
import { RenderMeasurementTreeService } from "./render-measurement-tree.service";

/** Owns render-tree expansion and metric aggregation. */
@Module({
  controllers: [],
  exports: [RenderMeasurementTreeService],
  imports: [TreeAttachmentModule],
  providers: [RenderMeasurementTreeService],
})
export class RenderMeasurementTreeModule {}
