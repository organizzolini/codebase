import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { AttributePathsService } from "./attribute-paths.service";
import { AttributeMapModule } from "./modules/attribute-map/attribute-map.module";

/**
 * Classifies an event's raw tags into field values. Exports
 * {@link AttributePathsService}.
 */
@Module({
  controllers: [],
  exports: [AttributePathsService],
  imports: [EphemerisConstantsModule, AttributeMapModule],
  providers: [AttributePathsService],
})
export class AttributePathsModule {}
