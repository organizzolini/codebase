import { Module } from "@nestjs/common";

import { PatternAttributesService } from "./pattern-attributes.service";

/**
 * Provides and exports PatternAttributesService, the patterns' one definition.
 */
@Module({
  controllers: [],
  exports: [PatternAttributesService],
  imports: [],
  providers: [PatternAttributesService],
})
export class PatternAttributesModule {}
