import { Module } from "@nestjs/common";

import { HebrewKatakanaLetterCharacteristicsModule } from "../../hebrew-katakana-letter-characteristics.module";

import { DaletHebrewLetterCharacteristicsService } from "./dalet-hebrew-letter-characteristics.service";
import { LamedHebrewLetterCharacteristicsService } from "./lamed-hebrew-letter-characteristics.service";

/**
 * Provides and exports DaletHebrewLetterCharacteristicsService, LamedHebrewLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DaletHebrewLetterCharacteristicsService,
    LamedHebrewLetterCharacteristicsService,
  ],
  imports: [HebrewKatakanaLetterCharacteristicsModule],
  providers: [
    DaletHebrewLetterCharacteristicsService,
    LamedHebrewLetterCharacteristicsService,
  ],
})
export class DaletHebrewLetterCharacteristicsModule {}
