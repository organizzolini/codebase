import { Module } from "@nestjs/common";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";

import { AttributeContextService } from "./attribute-context.service";
import { UnitColumnsAttributeService } from "./unit-columns-attribute.service";

/**
 * Provides what attributes are measured from: {@link AttributeContextService}, and {@link UnitColumnsAttributeService}, the unit's width.
 */
@Module({
  controllers: [],
  exports: [AttributeContextService, UnitColumnsAttributeService],
  imports: [CodeModule, MatrixModule],
  providers: [AttributeContextService, UnitColumnsAttributeService],
})
export class AttributeContextModule {}
