import { Module } from "@nestjs/common";

import { ALatinLetterAttributesModule } from "./modules/a-latin-letter-attributes/a-latin-letter-attributes.module";
import { ELatinLetterAttributesModule } from "./modules/e-latin-letter-attributes/e-latin-letter-attributes.module";
import { ILatinLetterAttributesModule } from "./modules/i-latin-letter-attributes/i-latin-letter-attributes.module";
import { NLatinLetterAttributesModule } from "./modules/n-latin-letter-attributes/n-latin-letter-attributes.module";
import { TLatinLetterAttributesModule } from "./modules/t-latin-letter-attributes/t-latin-letter-attributes.module";
import { XLatinLetterAttributesModule } from "./modules/x-latin-letter-attributes/x-latin-letter-attributes.module";

/**
 * Provides and exports every latin letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ALatinLetterAttributesModule,
    ELatinLetterAttributesModule,
    ILatinLetterAttributesModule,
    NLatinLetterAttributesModule,
    TLatinLetterAttributesModule,
    XLatinLetterAttributesModule,
  ],
  imports: [
    ALatinLetterAttributesModule,
    ELatinLetterAttributesModule,
    ILatinLetterAttributesModule,
    NLatinLetterAttributesModule,
    TLatinLetterAttributesModule,
    XLatinLetterAttributesModule,
  ],
  providers: [],
})
export class LatinLetterRangesModule {}
