import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { AttributeMetadataService } from "./attribute-metadata.service";

/**
 * Attribute metadata module: reads the menu flags, icon and note an attribute node is stored with.
 */
@Module({
  controllers: [],
  exports: [AttributeMetadataService],
  imports: [EphemerisConstantsModule],
  providers: [AttributeMetadataService],
})
export class AttributeMetadataModule {}
