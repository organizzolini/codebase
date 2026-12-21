import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { HangulLetterCharacteristicsService } from "./hangul-letter-characteristics.service";

/**
 * Provides and exports HangulLetterCharacteristicsService, the Hangul facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [HangulLetterCharacteristicsService],
  imports: [LetterUtilitiesModule],
  providers: [HangulLetterCharacteristicsService],
})
export class HangulLetterCharacteristicsModule {}
