import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { LetterUtilitiesService } from "./letter-utilities.service";
import { AinArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-ain-to-beh/ain-arabic-letter-characteristics.service";
import { AlefArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-ain-to-beh/alef-arabic-letter-characteristics.service";
import { BehArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-ain-to-beh/beh-arabic-letter-characteristics.service";
import { DalArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-dal-to-hah/dal-arabic-letter-characteristics.service";
import { FehArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-dal-to-hah/feh-arabic-letter-characteristics.service";
import { HahArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-dal-to-hah/hah-arabic-letter-characteristics.service";
import { HehArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-heh-to-lam/heh-arabic-letter-characteristics.service";
import { KafArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-heh-to-lam/kaf-arabic-letter-characteristics.service";
import { LamArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-heh-to-lam/lam-arabic-letter-characteristics.service";
import { MeemArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-meem-to-qaf/meem-arabic-letter-characteristics.service";
import { NoonArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-meem-to-qaf/noon-arabic-letter-characteristics.service";
import { QafArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-meem-to-qaf/qaf-arabic-letter-characteristics.service";
import { RehArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-reh-to-seen/reh-arabic-letter-characteristics.service";
import { SadArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-reh-to-seen/sad-arabic-letter-characteristics.service";
import { SeenArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-reh-to-seen/seen-arabic-letter-characteristics.service";
import { TahArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-tah-to-yeh/tah-arabic-letter-characteristics.service";
import { WawArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-tah-to-yeh/waw-arabic-letter-characteristics.service";
import { YehArabicLetterCharacteristicsService } from "./modules/arabic/modules/arabic-tah-to-yeh/yeh-arabic-letter-characteristics.service";
import { DeltaGreekLetterCharacteristicsService } from "./modules/greek/modules/greek-delta-to-omega/delta-greek-letter-characteristics.service";
import { KappaGreekLetterCharacteristicsService } from "./modules/greek/modules/greek-delta-to-omega/kappa-greek-letter-characteristics.service";
import { LambdaGreekLetterCharacteristicsService } from "./modules/greek/modules/greek-delta-to-omega/lambda-greek-letter-characteristics.service";
import { OmegaGreekLetterCharacteristicsService } from "./modules/greek/modules/greek-delta-to-omega/omega-greek-letter-characteristics.service";
import { PhiGreekLetterCharacteristicsService } from "./modules/greek/modules/greek-phi-to-sigma/phi-greek-letter-characteristics.service";
import { PsiGreekLetterCharacteristicsService } from "./modules/greek/modules/greek-phi-to-sigma/psi-greek-letter-characteristics.service";
import { RhoGreekLetterCharacteristicsService } from "./modules/greek/modules/greek-phi-to-sigma/rho-greek-letter-characteristics.service";
import { SigmaGreekLetterCharacteristicsService } from "./modules/greek/modules/greek-phi-to-sigma/sigma-greek-letter-characteristics.service";
import { KieukHangulLetterCharacteristicsService } from "./modules/hangul/modules/hangul-kieuk-to-ya/kieuk-hangul-letter-characteristics.service";
import { PieupHangulLetterCharacteristicsService } from "./modules/hangul/modules/hangul-kieuk-to-ya/pieup-hangul-letter-characteristics.service";
import { YaHangulLetterCharacteristicsService } from "./modules/hangul/modules/hangul-kieuk-to-ya/ya-hangul-letter-characteristics.service";
import { YeoHangulLetterCharacteristicsService } from "./modules/hangul/modules/hangul-yeo-to-yu/yeo-hangul-letter-characteristics.service";
import { YoHangulLetterCharacteristicsService } from "./modules/hangul/modules/hangul-yeo-to-yu/yo-hangul-letter-characteristics.service";
import { YuHangulLetterCharacteristicsService } from "./modules/hangul/modules/hangul-yeo-to-yu/yu-hangul-letter-characteristics.service";
import { AoHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-ao-to-jia/ao-hanzi-letter-characteristics.service";
import { GanHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-ao-to-jia/gan-hanzi-letter-characteristics.service";
import { JiaHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-ao-to-jia/jia-hanzi-letter-characteristics.service";
import { JingHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-jing-to-shang/jing-hanzi-letter-characteristics.service";
import { MuHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-jing-to-shang/mu-hanzi-letter-characteristics.service";
import { ShangHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-jing-to-shang/shang-hanzi-letter-characteristics.service";
import { ShenHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-shen-to-tu/shen-hanzi-letter-characteristics.service";
import { TianHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-shen-to-tu/tian-hanzi-letter-characteristics.service";
import { TuHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-shen-to-tu/tu-hanzi-letter-characteristics.service";
import { TuSoilHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-tu-soil-to-you/tu-soil-hanzi-letter-characteristics.service";
import { WangHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-tu-soil-to-you/wang-hanzi-letter-characteristics.service";
import { YouHanziLetterCharacteristicsService } from "./modules/hanzi/modules/hanzi-tu-soil-to-you/you-hanzi-letter-characteristics.service";
import { DaletHebrewLetterCharacteristicsService } from "./modules/hebrew-katakana/dalet-hebrew-letter-characteristics.service";
import { LamedHebrewLetterCharacteristicsService } from "./modules/hebrew-katakana/lamed-hebrew-letter-characteristics.service";
import { TavHebrewLetterCharacteristicsService } from "./modules/hebrew-katakana/tav-hebrew-letter-characteristics.service";
import { YuKatakanaLetterCharacteristicsService } from "./modules/hebrew-katakana/yu-katakana-letter-characteristics.service";
import { ALatinLetterCharacteristicsService } from "./modules/latin/modules/latin-a-to-c/a-latin-letter-characteristics.service";
import { BLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-a-to-c/b-latin-letter-characteristics.service";
import { CLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-a-to-c/c-latin-letter-characteristics.service";
import { ELatinLetterCharacteristicsService } from "./modules/latin/modules/latin-e-to-h/e-latin-letter-characteristics.service";
import { FLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-e-to-h/f-latin-letter-characteristics.service";
import { HLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-e-to-h/h-latin-letter-characteristics.service";
import { ILatinLetterCharacteristicsService } from "./modules/latin/modules/latin-i-to-m/i-latin-letter-characteristics.service";
import { LLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-i-to-m/l-latin-letter-characteristics.service";
import { MLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-i-to-m/m-latin-letter-characteristics.service";
import { NLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-n-to-s/n-latin-letter-characteristics.service";
import { OLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-n-to-s/o-latin-letter-characteristics.service";
import { SLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-n-to-s/s-latin-letter-characteristics.service";
import { TLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-t-to-w/t-latin-letter-characteristics.service";
import { ULatinLetterCharacteristicsService } from "./modules/latin/modules/latin-t-to-w/u-latin-letter-characteristics.service";
import { WLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-t-to-w/w-latin-letter-characteristics.service";
import { XLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-x-to-z/x-latin-letter-characteristics.service";
import { YLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-x-to-z/y-latin-letter-characteristics.service";
import { ZLatinLetterCharacteristicsService } from "./modules/latin/modules/latin-x-to-z/z-latin-letter-characteristics.service";

/**
 * Provides and exports every letter service, one per letter, with an Arabic letter's positional
 * forms together. Each letter has one base template per script reading corner, or per positional
 * form for Arabic. Each template yields sixteen evaluators: four corners by four rotations.
 */
@Module({
  controllers: [],
  exports: [
    LetterUtilitiesService,
    ALatinLetterCharacteristicsService,
    AinArabicLetterCharacteristicsService,
    AlefArabicLetterCharacteristicsService,
    AoHanziLetterCharacteristicsService,
    BLatinLetterCharacteristicsService,
    BehArabicLetterCharacteristicsService,
    CLatinLetterCharacteristicsService,
    DalArabicLetterCharacteristicsService,
    DaletHebrewLetterCharacteristicsService,
    DeltaGreekLetterCharacteristicsService,
    ELatinLetterCharacteristicsService,
    FLatinLetterCharacteristicsService,
    FehArabicLetterCharacteristicsService,
    GanHanziLetterCharacteristicsService,
    HLatinLetterCharacteristicsService,
    HahArabicLetterCharacteristicsService,
    HehArabicLetterCharacteristicsService,
    ILatinLetterCharacteristicsService,
    JiaHanziLetterCharacteristicsService,
    JingHanziLetterCharacteristicsService,
    KafArabicLetterCharacteristicsService,
    KappaGreekLetterCharacteristicsService,
    KieukHangulLetterCharacteristicsService,
    LLatinLetterCharacteristicsService,
    LamArabicLetterCharacteristicsService,
    LambdaGreekLetterCharacteristicsService,
    LamedHebrewLetterCharacteristicsService,
    MLatinLetterCharacteristicsService,
    MeemArabicLetterCharacteristicsService,
    MuHanziLetterCharacteristicsService,
    NLatinLetterCharacteristicsService,
    NoonArabicLetterCharacteristicsService,
    OLatinLetterCharacteristicsService,
    OmegaGreekLetterCharacteristicsService,
    PhiGreekLetterCharacteristicsService,
    PieupHangulLetterCharacteristicsService,
    PsiGreekLetterCharacteristicsService,
    QafArabicLetterCharacteristicsService,
    RehArabicLetterCharacteristicsService,
    RhoGreekLetterCharacteristicsService,
    SLatinLetterCharacteristicsService,
    SadArabicLetterCharacteristicsService,
    SeenArabicLetterCharacteristicsService,
    ShangHanziLetterCharacteristicsService,
    ShenHanziLetterCharacteristicsService,
    SigmaGreekLetterCharacteristicsService,
    TLatinLetterCharacteristicsService,
    TahArabicLetterCharacteristicsService,
    TavHebrewLetterCharacteristicsService,
    TianHanziLetterCharacteristicsService,
    TuHanziLetterCharacteristicsService,
    TuSoilHanziLetterCharacteristicsService,
    ULatinLetterCharacteristicsService,
    WLatinLetterCharacteristicsService,
    WangHanziLetterCharacteristicsService,
    WawArabicLetterCharacteristicsService,
    XLatinLetterCharacteristicsService,
    YLatinLetterCharacteristicsService,
    YaHangulLetterCharacteristicsService,
    YehArabicLetterCharacteristicsService,
    YeoHangulLetterCharacteristicsService,
    YoHangulLetterCharacteristicsService,
    YouHanziLetterCharacteristicsService,
    YuHangulLetterCharacteristicsService,
    YuKatakanaLetterCharacteristicsService,
    ZLatinLetterCharacteristicsService,
  ],
  imports: [SubmatrixUtilitiesModule],
  providers: [
    LetterUtilitiesService,
    ALatinLetterCharacteristicsService,
    AinArabicLetterCharacteristicsService,
    AlefArabicLetterCharacteristicsService,
    AoHanziLetterCharacteristicsService,
    BLatinLetterCharacteristicsService,
    BehArabicLetterCharacteristicsService,
    CLatinLetterCharacteristicsService,
    DalArabicLetterCharacteristicsService,
    DaletHebrewLetterCharacteristicsService,
    DeltaGreekLetterCharacteristicsService,
    ELatinLetterCharacteristicsService,
    FLatinLetterCharacteristicsService,
    FehArabicLetterCharacteristicsService,
    GanHanziLetterCharacteristicsService,
    HLatinLetterCharacteristicsService,
    HahArabicLetterCharacteristicsService,
    HehArabicLetterCharacteristicsService,
    ILatinLetterCharacteristicsService,
    JiaHanziLetterCharacteristicsService,
    JingHanziLetterCharacteristicsService,
    KafArabicLetterCharacteristicsService,
    KappaGreekLetterCharacteristicsService,
    KieukHangulLetterCharacteristicsService,
    LLatinLetterCharacteristicsService,
    LamArabicLetterCharacteristicsService,
    LambdaGreekLetterCharacteristicsService,
    LamedHebrewLetterCharacteristicsService,
    MLatinLetterCharacteristicsService,
    MeemArabicLetterCharacteristicsService,
    MuHanziLetterCharacteristicsService,
    NLatinLetterCharacteristicsService,
    NoonArabicLetterCharacteristicsService,
    OLatinLetterCharacteristicsService,
    OmegaGreekLetterCharacteristicsService,
    PhiGreekLetterCharacteristicsService,
    PieupHangulLetterCharacteristicsService,
    PsiGreekLetterCharacteristicsService,
    QafArabicLetterCharacteristicsService,
    RehArabicLetterCharacteristicsService,
    RhoGreekLetterCharacteristicsService,
    SLatinLetterCharacteristicsService,
    SadArabicLetterCharacteristicsService,
    SeenArabicLetterCharacteristicsService,
    ShangHanziLetterCharacteristicsService,
    ShenHanziLetterCharacteristicsService,
    SigmaGreekLetterCharacteristicsService,
    TLatinLetterCharacteristicsService,
    TahArabicLetterCharacteristicsService,
    TavHebrewLetterCharacteristicsService,
    TianHanziLetterCharacteristicsService,
    TuHanziLetterCharacteristicsService,
    TuSoilHanziLetterCharacteristicsService,
    ULatinLetterCharacteristicsService,
    WLatinLetterCharacteristicsService,
    WangHanziLetterCharacteristicsService,
    WawArabicLetterCharacteristicsService,
    XLatinLetterCharacteristicsService,
    YLatinLetterCharacteristicsService,
    YaHangulLetterCharacteristicsService,
    YehArabicLetterCharacteristicsService,
    YeoHangulLetterCharacteristicsService,
    YoHangulLetterCharacteristicsService,
    YouHanziLetterCharacteristicsService,
    YuHangulLetterCharacteristicsService,
    YuKatakanaLetterCharacteristicsService,
    ZLatinLetterCharacteristicsService,
  ],
})
export class LetterCharacteristicsModule {}
