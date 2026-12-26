import { Module } from "@nestjs/common";

import { SievesModule } from "../sieves/sieves.module";

import { SequencesService } from "./sequences.service";

/**
 * Hosts the aliquot and quasi-aliquot fates of each number.
 */
@Module({
  controllers: [],
  exports: [SequencesService],
  imports: [SievesModule],
  providers: [SequencesService],
})
export class SequencesModule {}
