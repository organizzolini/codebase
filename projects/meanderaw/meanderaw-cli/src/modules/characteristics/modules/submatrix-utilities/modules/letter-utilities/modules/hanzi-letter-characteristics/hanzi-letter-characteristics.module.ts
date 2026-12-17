import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { HanziLetterCharacteristicsService } from "./hanzi-letter-characteristics.service";

/**
 * Provides and exports HanziLetterCharacteristicsService, the Hanzi facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [HanziLetterCharacteristicsService],
  imports: [LetterUtilitiesModule],
  providers: [HanziLetterCharacteristicsService],
})
export class HanziLetterCharacteristicsModule {}
