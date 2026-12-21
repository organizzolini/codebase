import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "./letter-utilities.module";
import { ArabicLetterRangesModule } from "./modules/arabic-letter-characteristics/arabic-letter-ranges.module";
import { GreekLetterRangesModule } from "./modules/greek-letter-characteristics/greek-letter-ranges.module";
import { HangulLetterRangesModule } from "./modules/hangul-letter-characteristics/hangul-letter-ranges.module";
import { HanziLetterRangesModule } from "./modules/hanzi-letter-characteristics/hanzi-letter-ranges.module";
import { HebrewKatakanaLetterRangesModule } from "./modules/hebrew-katakana-letter-characteristics/hebrew-katakana-letter-ranges.module";
import { LatinLetterRangesModule } from "./modules/latin-letter-characteristics/latin-letter-ranges.module";

/**
 * Provides and exports every letter service through one module per script, with an Arabic letter's positional
 * forms together. Each letter has one base template per script reading corner, or per positional
 * form for Arabic. Each template yields sixteen evaluators: four corners by four rotations.
 */
@Module({
  controllers: [],
  exports: [
    ArabicLetterRangesModule,
    GreekLetterRangesModule,
    HangulLetterRangesModule,
    HanziLetterRangesModule,
    HebrewKatakanaLetterRangesModule,
    LatinLetterRangesModule,
    LetterUtilitiesModule,
  ],
  imports: [
    ArabicLetterRangesModule,
    GreekLetterRangesModule,
    HangulLetterRangesModule,
    HanziLetterRangesModule,
    HebrewKatakanaLetterRangesModule,
    LatinLetterRangesModule,
    LetterUtilitiesModule,
  ],
  providers: [],
})
export class LetterCharacteristicsModule {}
