import { Module } from "@nestjs/common";

import { AspectEventFormattingModule } from "../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.module";
import { CompoundShapesModule } from "../compound-shapes/compound-shapes.module";

import { CompoundPatternsService } from "./compound-patterns.service";

/**
 * NestJS module for the compound patterns of three to six bodies.
 * Exports {@link CompoundPatternsService}, which detects them.
 */
@Module({
  controllers: [],
  exports: [CompoundPatternsService],
  imports: [AspectEventFormattingModule, CompoundShapesModule],
  providers: [CompoundPatternsService],
})
export class CompoundPatternsModule {}
