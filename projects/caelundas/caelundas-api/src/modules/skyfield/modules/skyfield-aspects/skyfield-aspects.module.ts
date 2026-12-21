import { Module } from "@nestjs/common";

import { SkyfieldCompoundAspectsModule } from "./modules/skyfield-compound-aspects/skyfield-compound-aspects.module";
import { SkyfieldAspectsService } from "./skyfield-aspects.service";

/**
 * Skyfield aspects module: computes simple (major, minor, specialty) and compound planetary aspects.
 */
@Module({
  controllers: [],
  exports: [SkyfieldAspectsService],
  imports: [SkyfieldCompoundAspectsModule],
  providers: [SkyfieldAspectsService],
})
export class SkyfieldAspectsModule {}
