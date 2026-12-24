import { Module } from "@nestjs/common";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";

import { AttributeContextService } from "./attribute-context.service";

/**
 * NestJS module providing AttributeContextService. Exports {@link AttributeContextService}.
 */
@Module({
  controllers: [],
  exports: [AttributeContextService],
  imports: [CodeModule, MatrixModule],
  providers: [AttributeContextService],
})
export class AttributeContextModule {}
