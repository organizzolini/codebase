import { Module } from "@nestjs/common";

import { ArabicLetterCharacteristicsModule } from "../../arabic-letter-characteristics.module";

import { MeemArabicLetterCharacteristicsService } from "./meem-arabic-letter-characteristics.service";
import { NoonArabicLetterCharacteristicsService } from "./noon-arabic-letter-characteristics.service";
import { QafArabicLetterCharacteristicsService } from "./qaf-arabic-letter-characteristics.service";

/**
 * Provides and exports MeemArabicLetterCharacteristicsService, NoonArabicLetterCharacteristicsService, QafArabicLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    MeemArabicLetterCharacteristicsService,
    NoonArabicLetterCharacteristicsService,
    QafArabicLetterCharacteristicsService,
  ],
  imports: [ArabicLetterCharacteristicsModule],
  providers: [
    MeemArabicLetterCharacteristicsService,
    NoonArabicLetterCharacteristicsService,
    QafArabicLetterCharacteristicsService,
  ],
})
export class MeemArabicLetterCharacteristicsModule {}
