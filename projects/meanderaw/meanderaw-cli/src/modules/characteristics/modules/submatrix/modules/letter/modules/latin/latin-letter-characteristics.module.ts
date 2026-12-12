import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../letter-utilities/letter-utilities.module";

import { ALatinLetterCharacteristicsService } from "./modules/latin-a-to-c/a-latin-letter-characteristics.service";
import { BLatinLetterCharacteristicsService } from "./modules/latin-a-to-c/b-latin-letter-characteristics.service";
import { CLatinLetterCharacteristicsService } from "./modules/latin-a-to-c/c-latin-letter-characteristics.service";
import { ELatinLetterCharacteristicsService } from "./modules/latin-e-to-h/e-latin-letter-characteristics.service";
import { FLatinLetterCharacteristicsService } from "./modules/latin-e-to-h/f-latin-letter-characteristics.service";
import { HLatinLetterCharacteristicsService } from "./modules/latin-e-to-h/h-latin-letter-characteristics.service";
import { ILatinLetterCharacteristicsService } from "./modules/latin-i-to-m/i-latin-letter-characteristics.service";
import { LLatinLetterCharacteristicsService } from "./modules/latin-i-to-m/l-latin-letter-characteristics.service";
import { MLatinLetterCharacteristicsService } from "./modules/latin-i-to-m/m-latin-letter-characteristics.service";
import { NLatinLetterCharacteristicsService } from "./modules/latin-n-to-s/n-latin-letter-characteristics.service";
import { OLatinLetterCharacteristicsService } from "./modules/latin-n-to-s/o-latin-letter-characteristics.service";
import { SLatinLetterCharacteristicsService } from "./modules/latin-n-to-s/s-latin-letter-characteristics.service";
import { TLatinLetterCharacteristicsService } from "./modules/latin-t-to-w/t-latin-letter-characteristics.service";
import { ULatinLetterCharacteristicsService } from "./modules/latin-t-to-w/u-latin-letter-characteristics.service";
import { WLatinLetterCharacteristicsService } from "./modules/latin-t-to-w/w-latin-letter-characteristics.service";
import { XLatinLetterCharacteristicsService } from "./modules/latin-x-to-z/x-latin-letter-characteristics.service";
import { YLatinLetterCharacteristicsService } from "./modules/latin-x-to-z/y-latin-letter-characteristics.service";
import { ZLatinLetterCharacteristicsService } from "./modules/latin-x-to-z/z-latin-letter-characteristics.service";

/**
 * Provides and exports every latin letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ALatinLetterCharacteristicsService,
    BLatinLetterCharacteristicsService,
    CLatinLetterCharacteristicsService,
    ELatinLetterCharacteristicsService,
    FLatinLetterCharacteristicsService,
    HLatinLetterCharacteristicsService,
    ILatinLetterCharacteristicsService,
    LLatinLetterCharacteristicsService,
    MLatinLetterCharacteristicsService,
    NLatinLetterCharacteristicsService,
    OLatinLetterCharacteristicsService,
    SLatinLetterCharacteristicsService,
    TLatinLetterCharacteristicsService,
    ULatinLetterCharacteristicsService,
    WLatinLetterCharacteristicsService,
    XLatinLetterCharacteristicsService,
    YLatinLetterCharacteristicsService,
    ZLatinLetterCharacteristicsService,
  ],
  imports: [LetterUtilitiesModule],
  providers: [
    ALatinLetterCharacteristicsService,
    BLatinLetterCharacteristicsService,
    CLatinLetterCharacteristicsService,
    ELatinLetterCharacteristicsService,
    FLatinLetterCharacteristicsService,
    HLatinLetterCharacteristicsService,
    ILatinLetterCharacteristicsService,
    LLatinLetterCharacteristicsService,
    MLatinLetterCharacteristicsService,
    NLatinLetterCharacteristicsService,
    OLatinLetterCharacteristicsService,
    SLatinLetterCharacteristicsService,
    TLatinLetterCharacteristicsService,
    ULatinLetterCharacteristicsService,
    WLatinLetterCharacteristicsService,
    XLatinLetterCharacteristicsService,
    YLatinLetterCharacteristicsService,
    ZLatinLetterCharacteristicsService,
  ],
})
export class LatinLetterCharacteristicsModule {}
