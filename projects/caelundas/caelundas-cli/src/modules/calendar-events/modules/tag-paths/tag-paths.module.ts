import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { TagMapModule } from "./modules/tag-map/tag-map.module";
import { TagParentsModule } from "./modules/tag-parents/tag-parents.module";
import { TagPathsService } from "./tag-paths.service";

/**
 * Classifies an event's raw tags into tag-tree paths. Exports
 * {@link TagPathsService}.
 */
@Module({
  controllers: [],
  exports: [TagPathsService],
  imports: [EphemerisConstantsModule, TagMapModule, TagParentsModule],
  providers: [TagPathsService],
})
export class TagPathsModule {}
