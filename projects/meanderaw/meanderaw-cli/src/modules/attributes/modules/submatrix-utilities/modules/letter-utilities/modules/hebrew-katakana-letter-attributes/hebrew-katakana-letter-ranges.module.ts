import { Module } from "@nestjs/common";

import { DaletHebrewLetterAttributesModule } from "./modules/dalet-hebrew-letter-attributes/dalet-hebrew-letter-attributes.module";
import { TavHebrewLetterAttributesModule } from "./modules/tav-hebrew-letter-attributes/tav-hebrew-letter-attributes.module";

/**
 * Provides and exports every hebrew katakana letter service, one per letter.
 */
@Module({
  controllers: [],
  exports: [DaletHebrewLetterAttributesModule, TavHebrewLetterAttributesModule],
  imports: [DaletHebrewLetterAttributesModule, TavHebrewLetterAttributesModule],
  providers: [],
})
export class HebrewKatakanaLetterRangesModule {}
