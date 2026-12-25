import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { AttributeMapService } from "./attribute-map.service";

/**
 * Maps raw tags to attribute-tree nodes. Exports {@link AttributeMapService}.
 */
@Module({
  controllers: [],
  exports: [AttributeMapService],
  imports: [EphemerisConstantsModule],
  providers: [AttributeMapService],
})
export class AttributeMapModule {}
