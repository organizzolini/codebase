import { Module } from "@nestjs/common";

import { AttributesModule } from "../../../../attributes.module";

import { AttributeDefinitionsService } from "./attribute-definitions.service";

/**
 * Describes every root, field and value a meander's attributes are stored as.
 */
@Module({
  controllers: [],
  exports: [AttributeDefinitionsService],
  imports: [AttributesModule],
  providers: [AttributeDefinitionsService],
})
export class AttributeDefinitionsModule {}
