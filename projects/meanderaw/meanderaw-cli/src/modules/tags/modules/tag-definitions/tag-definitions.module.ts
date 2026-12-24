import { Module } from "@nestjs/common";

import { AttributesModule } from "../../../attributes/attributes.module";

import { TagDefinitionsService } from "./tag-definitions.service";

/**
 * Describes every attribute of a meander as a tag.
 */
@Module({
  controllers: [],
  exports: [TagDefinitionsService],
  imports: [AttributesModule],
  providers: [TagDefinitionsService],
})
export class TagDefinitionsModule {}
