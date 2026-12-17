import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { HebrewKatakanaLetterCharacteristicsService } from "./hebrew-katakana-letter-characteristics.service";

/**
 * Provides and exports HebrewKatakanaLetterCharacteristicsService, the Hebrew and Katakana facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [HebrewKatakanaLetterCharacteristicsService],
  imports: [LetterUtilitiesModule],
  providers: [HebrewKatakanaLetterCharacteristicsService],
})
export class HebrewKatakanaLetterCharacteristicsModule {}
