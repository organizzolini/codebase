import { Module } from "@nestjs/common";

import { AttributeRowsService } from "./attribute-rows.service";

/**
 * Attribute rows module: shapes the attribute index into the attributes query's rows.
 */
@Module({
  controllers: [],
  exports: [AttributeRowsService],
  imports: [],
  providers: [AttributeRowsService],
})
export class AttributeRowsModule {}
