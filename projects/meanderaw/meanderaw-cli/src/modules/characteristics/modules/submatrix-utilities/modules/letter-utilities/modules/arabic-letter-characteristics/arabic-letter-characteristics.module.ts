import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { ArabicLetterCharacteristicsService } from "./arabic-letter-characteristics.service";

/**
 * Provides and exports ArabicLetterCharacteristicsService, the Arabic facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [ArabicLetterCharacteristicsService],
  imports: [LetterUtilitiesModule],
  providers: [ArabicLetterCharacteristicsService],
})
export class ArabicLetterCharacteristicsModule {}
