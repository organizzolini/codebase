import { Module } from "@nestjs/common";

import { HebrewKatakanaLetterCharacteristicsModule } from "../../hebrew-katakana-letter-characteristics.module";

import { TavHebrewLetterCharacteristicsService } from "./tav-hebrew-letter-characteristics.service";
import { YuKatakanaLetterCharacteristicsService } from "./yu-katakana-letter-characteristics.service";

/**
 * Provides and exports TavHebrewLetterCharacteristicsService, YuKatakanaLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    TavHebrewLetterCharacteristicsService,
    YuKatakanaLetterCharacteristicsService,
  ],
  imports: [HebrewKatakanaLetterCharacteristicsModule],
  providers: [
    TavHebrewLetterCharacteristicsService,
    YuKatakanaLetterCharacteristicsService,
  ],
})
export class TavHebrewLetterCharacteristicsModule {}
