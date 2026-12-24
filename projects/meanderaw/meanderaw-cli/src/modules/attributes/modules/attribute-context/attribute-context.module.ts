import { Module } from "@nestjs/common";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";

import { AttributeContextService } from "./attribute-context.service";
import { UnitColumnsAttributeService } from "./unit-columns-attribute.service";

/**
 * NestJS module providing AttributeContextService. Exports {@link AttributeContextService}.
 */
@Module({
  controllers: [],
  exports: [AttributeContextService, UnitColumnsAttributeService],
  imports: [CodeModule, MatrixModule],
  providers: [AttributeContextService, UnitColumnsAttributeService],
})
export class AttributeContextModule {}
