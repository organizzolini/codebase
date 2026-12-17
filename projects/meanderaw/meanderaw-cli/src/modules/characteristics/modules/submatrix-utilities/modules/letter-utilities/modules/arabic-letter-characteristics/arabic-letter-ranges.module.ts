import { Module } from "@nestjs/common";

import { AinArabicLetterCharacteristicsModule } from "./modules/ain-arabic-letter-characteristics/ain-arabic-letter-characteristics.module";
import { DalArabicLetterCharacteristicsModule } from "./modules/dal-arabic-letter-characteristics/dal-arabic-letter-characteristics.module";
import { HehArabicLetterCharacteristicsModule } from "./modules/heh-arabic-letter-characteristics/heh-arabic-letter-characteristics.module";
import { MeemArabicLetterCharacteristicsModule } from "./modules/meem-arabic-letter-characteristics/meem-arabic-letter-characteristics.module";
import { RehArabicLetterCharacteristicsModule } from "./modules/reh-arabic-letter-characteristics/reh-arabic-letter-characteristics.module";
import { TahArabicLetterCharacteristicsModule } from "./modules/tah-arabic-letter-characteristics/tah-arabic-letter-characteristics.module";

/**
 * Provides and exports every arabic letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    AinArabicLetterCharacteristicsModule,
    DalArabicLetterCharacteristicsModule,
    HehArabicLetterCharacteristicsModule,
    MeemArabicLetterCharacteristicsModule,
    RehArabicLetterCharacteristicsModule,
    TahArabicLetterCharacteristicsModule,
  ],
  imports: [
    AinArabicLetterCharacteristicsModule,
    DalArabicLetterCharacteristicsModule,
    HehArabicLetterCharacteristicsModule,
    MeemArabicLetterCharacteristicsModule,
    RehArabicLetterCharacteristicsModule,
    TahArabicLetterCharacteristicsModule,
  ],
  providers: [],
})
export class ArabicLetterRangesModule {}
