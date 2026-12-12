import { Module } from "@nestjs/common";

import { ArabicLetterCharacteristicsModule } from "./modules/arabic/arabic-letter-characteristics.module";
import { GreekLetterCharacteristicsModule } from "./modules/greek/greek-letter-characteristics.module";
import { HangulLetterCharacteristicsModule } from "./modules/hangul/hangul-letter-characteristics.module";
import { HanziLetterCharacteristicsModule } from "./modules/hanzi/hanzi-letter-characteristics.module";
import { HebrewKatakanaLetterCharacteristicsModule } from "./modules/hebrew-katakana/hebrew-katakana-letter-characteristics.module";
import { LatinLetterCharacteristicsModule } from "./modules/latin/latin-letter-characteristics.module";
import { LetterUtilitiesModule } from "./modules/letter-utilities/letter-utilities.module";

/**
 * Provides and exports every letter service through one module per script, with an Arabic letter's positional
 * forms together. Each letter has one base template per script reading corner, or per positional
 * form for Arabic. Each template yields sixteen evaluators: four corners by four rotations.
 */
@Module({
  controllers: [],
  exports: [
    ArabicLetterCharacteristicsModule,
    GreekLetterCharacteristicsModule,
    HangulLetterCharacteristicsModule,
    HanziLetterCharacteristicsModule,
    HebrewKatakanaLetterCharacteristicsModule,
    LatinLetterCharacteristicsModule,
    LetterUtilitiesModule,
  ],
  imports: [
    ArabicLetterCharacteristicsModule,
    GreekLetterCharacteristicsModule,
    HangulLetterCharacteristicsModule,
    HanziLetterCharacteristicsModule,
    HebrewKatakanaLetterCharacteristicsModule,
    LatinLetterCharacteristicsModule,
    LetterUtilitiesModule,
  ],
  providers: [],
})
export class LetterCharacteristicsModule {}
