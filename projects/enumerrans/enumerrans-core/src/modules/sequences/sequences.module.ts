import { Module } from "@nestjs/common";

import { SequencesService } from "./sequences.service";

/**
 * Hosts the aliquot and quasi-aliquot fates of each number.
 */
@Module({
  controllers: [],
  exports: [SequencesService],
  imports: [],
  providers: [SequencesService],
})
export class SequencesModule {}
