import { Module } from "@nestjs/common";

import { LatinLetterCharacteristicsModule } from "../../latin-letter-characteristics.module";

import { NLatinLetterCharacteristicsService } from "./n-latin-letter-characteristics.service";
import { OLatinLetterCharacteristicsService } from "./o-latin-letter-characteristics.service";
import { SLatinLetterCharacteristicsService } from "./s-latin-letter-characteristics.service";

/**
 * Provides and exports NLatinLetterCharacteristicsService, OLatinLetterCharacteristicsService, SLatinLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    NLatinLetterCharacteristicsService,
    OLatinLetterCharacteristicsService,
    SLatinLetterCharacteristicsService,
  ],
  imports: [LatinLetterCharacteristicsModule],
  providers: [
    NLatinLetterCharacteristicsService,
    OLatinLetterCharacteristicsService,
    SLatinLetterCharacteristicsService,
  ],
})
export class NLatinLetterCharacteristicsModule {}
