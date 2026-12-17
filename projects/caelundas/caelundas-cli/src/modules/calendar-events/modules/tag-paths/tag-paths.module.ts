import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { TagPathsService } from "./tag-paths.service";

/**
 * Classifies an event's raw tags into tag-tree paths. Exports
 * {@link TagPathsService}.
 */
@Module({
  controllers: [],
  exports: [TagPathsService],
  imports: [EphemerisConstantsModule],
  providers: [TagPathsService],
})
export class TagPathsModule {}
