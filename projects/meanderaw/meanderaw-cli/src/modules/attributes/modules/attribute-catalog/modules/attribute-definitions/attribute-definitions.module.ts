import { Module } from "@nestjs/common";

import { AttributesModule } from "../../../../attributes.module";

import { AttributeDefinitionsService } from "./attribute-definitions.service";

/**
 * Describes every attribute of a meander as a field or a value of one.
 */
@Module({
  controllers: [],
  exports: [AttributeDefinitionsService],
  imports: [AttributesModule],
  providers: [AttributeDefinitionsService],
})
export class AttributeDefinitionsModule {}
