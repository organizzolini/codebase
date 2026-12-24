import { Module } from "@nestjs/common";

import { DeltaGreekLetterAttributesModule } from "./modules/delta-greek-letter-attributes/delta-greek-letter-attributes.module";
import { LambdaGreekLetterAttributesModule } from "./modules/lambda-greek-letter-attributes/lambda-greek-letter-attributes.module";
import { PhiGreekLetterAttributesModule } from "./modules/phi-greek-letter-attributes/phi-greek-letter-attributes.module";
import { RhoGreekLetterAttributesModule } from "./modules/rho-greek-letter-attributes/rho-greek-letter-attributes.module";

/**
 * Provides and exports every greek letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DeltaGreekLetterAttributesModule,
    LambdaGreekLetterAttributesModule,
    PhiGreekLetterAttributesModule,
    RhoGreekLetterAttributesModule,
  ],
  imports: [
    DeltaGreekLetterAttributesModule,
    LambdaGreekLetterAttributesModule,
    PhiGreekLetterAttributesModule,
    RhoGreekLetterAttributesModule,
  ],
  providers: [],
})
export class GreekLetterRangesModule {}
