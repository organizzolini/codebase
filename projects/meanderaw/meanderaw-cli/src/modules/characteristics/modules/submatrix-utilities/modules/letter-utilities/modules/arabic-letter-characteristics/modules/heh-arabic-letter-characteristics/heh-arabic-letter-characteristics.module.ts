import { Module } from "@nestjs/common";

import { ArabicLetterCharacteristicsModule } from "../../arabic-letter-characteristics.module";

import { HehArabicLetterCharacteristicsService } from "./heh-arabic-letter-characteristics.service";
import { KafArabicLetterCharacteristicsService } from "./kaf-arabic-letter-characteristics.service";
import { LamArabicLetterCharacteristicsService } from "./lam-arabic-letter-characteristics.service";

/**
 * Provides and exports HehArabicLetterCharacteristicsService, KafArabicLetterCharacteristicsService, LamArabicLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    HehArabicLetterCharacteristicsService,
    KafArabicLetterCharacteristicsService,
    LamArabicLetterCharacteristicsService,
  ],
  imports: [ArabicLetterCharacteristicsModule],
  providers: [
    HehArabicLetterCharacteristicsService,
    KafArabicLetterCharacteristicsService,
    LamArabicLetterCharacteristicsService,
  ],
})
export class HehArabicLetterCharacteristicsModule {}
