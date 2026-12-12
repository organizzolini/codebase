import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../letter-utilities/letter-utilities.module";

import { AinArabicLetterCharacteristicsService } from "./modules/arabic-ain-to-beh/ain-arabic-letter-characteristics.service";
import { AlefArabicLetterCharacteristicsService } from "./modules/arabic-ain-to-beh/alef-arabic-letter-characteristics.service";
import { BehArabicLetterCharacteristicsService } from "./modules/arabic-ain-to-beh/beh-arabic-letter-characteristics.service";
import { DalArabicLetterCharacteristicsService } from "./modules/arabic-dal-to-hah/dal-arabic-letter-characteristics.service";
import { FehArabicLetterCharacteristicsService } from "./modules/arabic-dal-to-hah/feh-arabic-letter-characteristics.service";
import { HahArabicLetterCharacteristicsService } from "./modules/arabic-dal-to-hah/hah-arabic-letter-characteristics.service";
import { HehArabicLetterCharacteristicsService } from "./modules/arabic-heh-to-lam/heh-arabic-letter-characteristics.service";
import { KafArabicLetterCharacteristicsService } from "./modules/arabic-heh-to-lam/kaf-arabic-letter-characteristics.service";
import { LamArabicLetterCharacteristicsService } from "./modules/arabic-heh-to-lam/lam-arabic-letter-characteristics.service";
import { MeemArabicLetterCharacteristicsService } from "./modules/arabic-meem-to-qaf/meem-arabic-letter-characteristics.service";
import { NoonArabicLetterCharacteristicsService } from "./modules/arabic-meem-to-qaf/noon-arabic-letter-characteristics.service";
import { QafArabicLetterCharacteristicsService } from "./modules/arabic-meem-to-qaf/qaf-arabic-letter-characteristics.service";
import { RehArabicLetterCharacteristicsService } from "./modules/arabic-reh-to-seen/reh-arabic-letter-characteristics.service";
import { SadArabicLetterCharacteristicsService } from "./modules/arabic-reh-to-seen/sad-arabic-letter-characteristics.service";
import { SeenArabicLetterCharacteristicsService } from "./modules/arabic-reh-to-seen/seen-arabic-letter-characteristics.service";
import { TahArabicLetterCharacteristicsService } from "./modules/arabic-tah-to-yeh/tah-arabic-letter-characteristics.service";
import { WawArabicLetterCharacteristicsService } from "./modules/arabic-tah-to-yeh/waw-arabic-letter-characteristics.service";
import { YehArabicLetterCharacteristicsService } from "./modules/arabic-tah-to-yeh/yeh-arabic-letter-characteristics.service";

/**
 * Provides and exports every arabic letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    AinArabicLetterCharacteristicsService,
    AlefArabicLetterCharacteristicsService,
    BehArabicLetterCharacteristicsService,
    DalArabicLetterCharacteristicsService,
    FehArabicLetterCharacteristicsService,
    HahArabicLetterCharacteristicsService,
    HehArabicLetterCharacteristicsService,
    KafArabicLetterCharacteristicsService,
    LamArabicLetterCharacteristicsService,
    MeemArabicLetterCharacteristicsService,
    NoonArabicLetterCharacteristicsService,
    QafArabicLetterCharacteristicsService,
    RehArabicLetterCharacteristicsService,
    SadArabicLetterCharacteristicsService,
    SeenArabicLetterCharacteristicsService,
    TahArabicLetterCharacteristicsService,
    WawArabicLetterCharacteristicsService,
    YehArabicLetterCharacteristicsService,
  ],
  imports: [LetterUtilitiesModule],
  providers: [
    AinArabicLetterCharacteristicsService,
    AlefArabicLetterCharacteristicsService,
    BehArabicLetterCharacteristicsService,
    DalArabicLetterCharacteristicsService,
    FehArabicLetterCharacteristicsService,
    HahArabicLetterCharacteristicsService,
    HehArabicLetterCharacteristicsService,
    KafArabicLetterCharacteristicsService,
    LamArabicLetterCharacteristicsService,
    MeemArabicLetterCharacteristicsService,
    NoonArabicLetterCharacteristicsService,
    QafArabicLetterCharacteristicsService,
    RehArabicLetterCharacteristicsService,
    SadArabicLetterCharacteristicsService,
    SeenArabicLetterCharacteristicsService,
    TahArabicLetterCharacteristicsService,
    WawArabicLetterCharacteristicsService,
    YehArabicLetterCharacteristicsService,
  ],
})
export class ArabicLetterCharacteristicsModule {}
