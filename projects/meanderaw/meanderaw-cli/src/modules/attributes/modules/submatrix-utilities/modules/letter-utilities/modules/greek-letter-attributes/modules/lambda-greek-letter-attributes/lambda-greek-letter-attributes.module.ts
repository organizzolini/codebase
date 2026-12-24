import { Module } from "@nestjs/common";

import { GreekLetterAttributesModule } from "../../greek-letter-attributes.module";

import { LambdaGreekLetterAttributesService } from "./lambda-greek-letter-attributes.service";
import { OmegaGreekLetterAttributesService } from "./omega-greek-letter-attributes.service";

/**
 * Provides and exports LambdaGreekLetterAttributesService, OmegaGreekLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    LambdaGreekLetterAttributesService,
    OmegaGreekLetterAttributesService,
  ],
  imports: [GreekLetterAttributesModule],
  providers: [
    LambdaGreekLetterAttributesService,
    OmegaGreekLetterAttributesService,
  ],
})
export class LambdaGreekLetterAttributesModule {}
