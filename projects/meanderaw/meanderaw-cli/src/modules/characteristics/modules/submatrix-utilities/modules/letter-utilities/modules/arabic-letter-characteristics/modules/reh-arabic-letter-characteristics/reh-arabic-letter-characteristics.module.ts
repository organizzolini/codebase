import { Module } from "@nestjs/common";

import { ArabicLetterCharacteristicsModule } from "../../arabic-letter-characteristics.module";

import { RehArabicLetterCharacteristicsService } from "./reh-arabic-letter-characteristics.service";
import { SadArabicLetterCharacteristicsService } from "./sad-arabic-letter-characteristics.service";
import { SeenArabicLetterCharacteristicsService } from "./seen-arabic-letter-characteristics.service";

/**
 * Provides and exports RehArabicLetterCharacteristicsService, SadArabicLetterCharacteristicsService, SeenArabicLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    RehArabicLetterCharacteristicsService,
    SadArabicLetterCharacteristicsService,
    SeenArabicLetterCharacteristicsService,
  ],
  imports: [ArabicLetterCharacteristicsModule],
  providers: [
    RehArabicLetterCharacteristicsService,
    SadArabicLetterCharacteristicsService,
    SeenArabicLetterCharacteristicsService,
  ],
})
export class RehArabicLetterCharacteristicsModule {}
