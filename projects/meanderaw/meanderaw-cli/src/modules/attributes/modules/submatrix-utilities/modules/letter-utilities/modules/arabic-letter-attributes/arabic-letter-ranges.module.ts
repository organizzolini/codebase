import { Module } from "@nestjs/common";

import { AinArabicLetterAttributesModule } from "./modules/ain-arabic-letter-attributes/ain-arabic-letter-attributes.module";
import { DalArabicLetterAttributesModule } from "./modules/dal-arabic-letter-attributes/dal-arabic-letter-attributes.module";
import { HehArabicLetterAttributesModule } from "./modules/heh-arabic-letter-attributes/heh-arabic-letter-attributes.module";
import { MeemArabicLetterAttributesModule } from "./modules/meem-arabic-letter-attributes/meem-arabic-letter-attributes.module";
import { RehArabicLetterAttributesModule } from "./modules/reh-arabic-letter-attributes/reh-arabic-letter-attributes.module";
import { TahArabicLetterAttributesModule } from "./modules/tah-arabic-letter-attributes/tah-arabic-letter-attributes.module";

/**
 * Provides and exports every arabic letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    AinArabicLetterAttributesModule,
    DalArabicLetterAttributesModule,
    HehArabicLetterAttributesModule,
    MeemArabicLetterAttributesModule,
    RehArabicLetterAttributesModule,
    TahArabicLetterAttributesModule,
  ],
  imports: [
    AinArabicLetterAttributesModule,
    DalArabicLetterAttributesModule,
    HehArabicLetterAttributesModule,
    MeemArabicLetterAttributesModule,
    RehArabicLetterAttributesModule,
    TahArabicLetterAttributesModule,
  ],
  providers: [],
})
export class ArabicLetterRangesModule {}
