import { Module } from "@nestjs/common";

import { HanziLetterAttributesModule } from "../../hanzi-letter-attributes.module";

import { TuSoilHanziLetterAttributesService } from "./tu-soil-hanzi-letter-attributes.service";
import { WangHanziLetterAttributesService } from "./wang-hanzi-letter-attributes.service";
import { YouHanziLetterAttributesService } from "./you-hanzi-letter-attributes.service";

/**
 * Provides and exports TuSoilHanziLetterAttributesService, WangHanziLetterAttributesService, YouHanziLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    TuSoilHanziLetterAttributesService,
    WangHanziLetterAttributesService,
    YouHanziLetterAttributesService,
  ],
  imports: [HanziLetterAttributesModule],
  providers: [
    TuSoilHanziLetterAttributesService,
    WangHanziLetterAttributesService,
    YouHanziLetterAttributesService,
  ],
})
export class TuSoilHanziLetterAttributesModule {}
