import { Module } from "@nestjs/common";

import { ALatinLetterCharacteristicsModule } from "./modules/a-latin-letter-characteristics/a-latin-letter-characteristics.module";
import { ELatinLetterCharacteristicsModule } from "./modules/e-latin-letter-characteristics/e-latin-letter-characteristics.module";
import { ILatinLetterCharacteristicsModule } from "./modules/i-latin-letter-characteristics/i-latin-letter-characteristics.module";
import { NLatinLetterCharacteristicsModule } from "./modules/n-latin-letter-characteristics/n-latin-letter-characteristics.module";
import { TLatinLetterCharacteristicsModule } from "./modules/t-latin-letter-characteristics/t-latin-letter-characteristics.module";
import { XLatinLetterCharacteristicsModule } from "./modules/x-latin-letter-characteristics/x-latin-letter-characteristics.module";

/**
 * Provides and exports every latin letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ALatinLetterCharacteristicsModule,
    ELatinLetterCharacteristicsModule,
    ILatinLetterCharacteristicsModule,
    NLatinLetterCharacteristicsModule,
    TLatinLetterCharacteristicsModule,
    XLatinLetterCharacteristicsModule,
  ],
  imports: [
    ALatinLetterCharacteristicsModule,
    ELatinLetterCharacteristicsModule,
    ILatinLetterCharacteristicsModule,
    NLatinLetterCharacteristicsModule,
    TLatinLetterCharacteristicsModule,
    XLatinLetterCharacteristicsModule,
  ],
  providers: [],
})
export class LatinLetterRangesModule {}
