import { Module } from "@nestjs/common";

import { LatinLetterCharacteristicsModule } from "../../latin-letter-characteristics.module";

import { ALatinLetterCharacteristicsService } from "./a-latin-letter-characteristics.service";
import { BLatinLetterCharacteristicsService } from "./b-latin-letter-characteristics.service";
import { CLatinLetterCharacteristicsService } from "./c-latin-letter-characteristics.service";

/**
 * Provides and exports ALatinLetterCharacteristicsService, BLatinLetterCharacteristicsService, CLatinLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ALatinLetterCharacteristicsService,
    BLatinLetterCharacteristicsService,
    CLatinLetterCharacteristicsService,
  ],
  imports: [LatinLetterCharacteristicsModule],
  providers: [
    ALatinLetterCharacteristicsService,
    BLatinLetterCharacteristicsService,
    CLatinLetterCharacteristicsService,
  ],
})
export class ALatinLetterCharacteristicsModule {}
