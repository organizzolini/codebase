import { Module } from "@nestjs/common";

import { AoHanziLetterAttributesModule } from "./modules/ao-hanzi-letter-attributes/ao-hanzi-letter-attributes.module";
import { JingHanziLetterAttributesModule } from "./modules/jing-hanzi-letter-attributes/jing-hanzi-letter-attributes.module";
import { ShenHanziLetterAttributesModule } from "./modules/shen-hanzi-letter-attributes/shen-hanzi-letter-attributes.module";
import { TuSoilHanziLetterAttributesModule } from "./modules/tu-soil-hanzi-letter-attributes/tu-soil-hanzi-letter-attributes.module";

/**
 * Provides and exports every hanzi letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    AoHanziLetterAttributesModule,
    JingHanziLetterAttributesModule,
    ShenHanziLetterAttributesModule,
    TuSoilHanziLetterAttributesModule,
  ],
  imports: [
    AoHanziLetterAttributesModule,
    JingHanziLetterAttributesModule,
    ShenHanziLetterAttributesModule,
    TuSoilHanziLetterAttributesModule,
  ],
  providers: [],
})
export class HanziLetterRangesModule {}
