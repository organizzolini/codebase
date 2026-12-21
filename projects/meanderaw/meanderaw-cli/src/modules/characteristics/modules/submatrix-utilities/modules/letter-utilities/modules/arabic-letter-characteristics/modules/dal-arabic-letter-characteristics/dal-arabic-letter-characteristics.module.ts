import { Module } from "@nestjs/common";

import { ArabicLetterCharacteristicsModule } from "../../arabic-letter-characteristics.module";

import { DalArabicLetterCharacteristicsService } from "./dal-arabic-letter-characteristics.service";
import { FehArabicLetterCharacteristicsService } from "./feh-arabic-letter-characteristics.service";
import { HahArabicLetterCharacteristicsService } from "./hah-arabic-letter-characteristics.service";

/**
 * Provides and exports DalArabicLetterCharacteristicsService, FehArabicLetterCharacteristicsService, HahArabicLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DalArabicLetterCharacteristicsService,
    FehArabicLetterCharacteristicsService,
    HahArabicLetterCharacteristicsService,
  ],
  imports: [ArabicLetterCharacteristicsModule],
  providers: [
    DalArabicLetterCharacteristicsService,
    FehArabicLetterCharacteristicsService,
    HahArabicLetterCharacteristicsService,
  ],
})
export class DalArabicLetterCharacteristicsModule {}
