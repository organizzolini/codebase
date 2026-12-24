import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { TagMetadataModule } from "../tags/modules/tag-metadata/tag-metadata.module";

import { TagMapModule } from "./modules/tag-map/tag-map.module";
import { TagPathsService } from "./tag-paths.service";

/**
 * Classifies an event's raw tags into field values. Exports
 * {@link TagPathsService}.
 */
@Module({
  controllers: [],
  exports: [TagPathsService],
  imports: [EphemerisConstantsModule, TagMapModule, TagMetadataModule],
  providers: [TagPathsService],
})
export class TagPathsModule {}
