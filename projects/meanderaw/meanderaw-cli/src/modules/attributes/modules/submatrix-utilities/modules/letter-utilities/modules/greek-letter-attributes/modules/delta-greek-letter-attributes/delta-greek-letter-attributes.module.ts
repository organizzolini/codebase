import { Module } from "@nestjs/common";

import { GreekLetterAttributesModule } from "../../greek-letter-attributes.module";

import { DeltaGreekLetterAttributesService } from "./delta-greek-letter-attributes.service";
import { KappaGreekLetterAttributesService } from "./kappa-greek-letter-attributes.service";

/**
 * Provides and exports DeltaGreekLetterAttributesService, KappaGreekLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DeltaGreekLetterAttributesService,
    KappaGreekLetterAttributesService,
  ],
  imports: [GreekLetterAttributesModule],
  providers: [
    DeltaGreekLetterAttributesService,
    KappaGreekLetterAttributesService,
  ],
})
export class DeltaGreekLetterAttributesModule {}
