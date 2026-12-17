import { Module } from "@nestjs/common";

import { DaletHebrewLetterCharacteristicsModule } from "./modules/dalet-hebrew-letter-characteristics/dalet-hebrew-letter-characteristics.module";
import { TavHebrewLetterCharacteristicsModule } from "./modules/tav-hebrew-letter-characteristics/tav-hebrew-letter-characteristics.module";

/**
 * Provides and exports every hebrew katakana letter service, one per letter.
 */
@Module({
  controllers: [],
  exports: [
    DaletHebrewLetterCharacteristicsModule,
    TavHebrewLetterCharacteristicsModule,
  ],
  imports: [
    DaletHebrewLetterCharacteristicsModule,
    TavHebrewLetterCharacteristicsModule,
  ],
  providers: [],
})
export class HebrewKatakanaLetterRangesModule {}
