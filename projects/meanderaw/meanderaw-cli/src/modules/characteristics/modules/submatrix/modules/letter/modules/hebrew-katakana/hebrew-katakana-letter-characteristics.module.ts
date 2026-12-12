import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../letter-utilities/letter-utilities.module";

import { DaletHebrewLetterCharacteristicsService } from "./modules/hebrew-katakana-dalet-to-lamed/dalet-hebrew-letter-characteristics.service";
import { LamedHebrewLetterCharacteristicsService } from "./modules/hebrew-katakana-dalet-to-lamed/lamed-hebrew-letter-characteristics.service";
import { TavHebrewLetterCharacteristicsService } from "./modules/hebrew-katakana-tav-to-yu/tav-hebrew-letter-characteristics.service";
import { YuKatakanaLetterCharacteristicsService } from "./modules/hebrew-katakana-tav-to-yu/yu-katakana-letter-characteristics.service";

/**
 * Provides and exports every hebrew katakana letter service, one per letter.
 */
@Module({
  controllers: [],
  exports: [
    DaletHebrewLetterCharacteristicsService,
    LamedHebrewLetterCharacteristicsService,
    TavHebrewLetterCharacteristicsService,
    YuKatakanaLetterCharacteristicsService,
  ],
  imports: [LetterUtilitiesModule],
  providers: [
    DaletHebrewLetterCharacteristicsService,
    LamedHebrewLetterCharacteristicsService,
    TavHebrewLetterCharacteristicsService,
    YuKatakanaLetterCharacteristicsService,
  ],
})
export class HebrewKatakanaLetterCharacteristicsModule {}
