import { Module } from "@nestjs/common";

import { CrossCountCharacteristicModule } from "../submatrix-utilities/modules/cross-count-characteristic/cross-count-characteristic.module";
import { ForkCountCharacteristicModule } from "../submatrix-utilities/modules/fork-count-characteristic/fork-count-characteristic.module";

import { CompoundUtilitiesService } from "./compound-utilities.service";

/**
 * Provides and exports the one stateless `CompoundUtilitiesService` every
 * compound group reads junction-free ink through, so the structure and
 * pattern groups import a single shared instance rather than each providing
 * its own. It imports the fork and cross groups whose evaluators that
 * service reads.
 */
@Module({
  controllers: [],
  exports: [CompoundUtilitiesService],
  imports: [CrossCountCharacteristicModule, ForkCountCharacteristicModule],
  providers: [CompoundUtilitiesService],
})
export class CompoundUtilitiesModule {}
