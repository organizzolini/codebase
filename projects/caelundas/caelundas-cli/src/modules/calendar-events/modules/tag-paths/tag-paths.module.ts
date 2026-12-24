import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { TagMapModule } from "./modules/tag-map/tag-map.module";
import { TagPathsService } from "./tag-paths.service";

/**
 * Classifies an event's raw tags into field values. Exports
 * {@link TagPathsService}.
 */
@Module({
  controllers: [],
  exports: [TagPathsService],
  imports: [EphemerisConstantsModule, TagMapModule],
  providers: [TagPathsService],
})
export class TagPathsModule {}
