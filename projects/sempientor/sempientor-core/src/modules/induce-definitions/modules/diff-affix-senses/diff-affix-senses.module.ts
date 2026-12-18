import { Module } from "@nestjs/common";

import { DiffAffixSensesService } from "./diff-affix-senses.service";

/**
 * Registers the diff affix senses service, which reads only the database and
 * never the model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [DiffAffixSensesService],
  imports: [],
  providers: [DiffAffixSensesService],
})
export class DiffAffixSensesModule {}
