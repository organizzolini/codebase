import { InstanceDiscoveryModule } from "@conformetry/core";
import { Module } from "@nestjs/common";

import { PatternsService } from "./patterns.service";

/**
 * Provides the judging of a destination directory against the patterns a generator's instances use.
 */
@Module({
  controllers: [],
  exports: [PatternsService],
  imports: [InstanceDiscoveryModule],
  providers: [PatternsService],
})
export class PatternsModule {}
