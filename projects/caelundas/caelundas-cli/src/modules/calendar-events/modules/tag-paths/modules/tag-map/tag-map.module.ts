import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { TagMapService } from "./tag-map.service";

/**
 * Maps raw tags to tag-tree nodes. Exports {@link TagMapService}.
 */
@Module({
  controllers: [],
  exports: [TagMapService],
  imports: [EphemerisConstantsModule],
  providers: [TagMapService],
})
export class TagMapModule {}
