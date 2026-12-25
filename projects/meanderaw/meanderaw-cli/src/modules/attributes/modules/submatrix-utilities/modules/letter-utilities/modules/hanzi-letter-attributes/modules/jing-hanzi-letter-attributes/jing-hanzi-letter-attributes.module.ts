import { Module } from "@nestjs/common";

import { HanziLetterAttributesModule } from "../../hanzi-letter-attributes.module";

import { JingHanziLetterAttributesService } from "./jing-hanzi-letter-attributes.service";
import { MuHanziLetterAttributesService } from "./mu-hanzi-letter-attributes.service";
import { ShangHanziLetterAttributesService } from "./shang-hanzi-letter-attributes.service";

/**
 * Provides and exports JingHanziLetterAttributesService, MuHanziLetterAttributesService, ShangHanziLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    JingHanziLetterAttributesService,
    MuHanziLetterAttributesService,
    ShangHanziLetterAttributesService,
  ],
  imports: [HanziLetterAttributesModule],
  providers: [
    JingHanziLetterAttributesService,
    MuHanziLetterAttributesService,
    ShangHanziLetterAttributesService,
  ],
})
export class JingHanziLetterAttributesModule {}
