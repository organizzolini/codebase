import { Module } from "@nestjs/common";

import { CharacteristicsModule } from "../../../characteristics/characteristics.module";

import { TagDefinitionsService } from "./tag-definitions.service";

/**
 * Describes every attribute of a meander as a tag.
 */
@Module({
  controllers: [],
  exports: [TagDefinitionsService],
  imports: [CharacteristicsModule],
  providers: [TagDefinitionsService],
})
export class TagDefinitionsModule {}
