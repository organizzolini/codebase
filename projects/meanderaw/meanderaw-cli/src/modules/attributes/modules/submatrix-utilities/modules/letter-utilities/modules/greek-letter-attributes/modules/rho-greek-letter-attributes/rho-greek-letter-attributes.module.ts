import { Module } from "@nestjs/common";

import { GreekLetterAttributesModule } from "../../greek-letter-attributes.module";

import { RhoGreekLetterAttributesService } from "./rho-greek-letter-attributes.service";
import { SigmaGreekLetterAttributesService } from "./sigma-greek-letter-attributes.service";

/**
 * Provides and exports RhoGreekLetterAttributesService, SigmaGreekLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [RhoGreekLetterAttributesService, SigmaGreekLetterAttributesService],
  imports: [GreekLetterAttributesModule],
  providers: [
    RhoGreekLetterAttributesService,
    SigmaGreekLetterAttributesService,
  ],
})
export class RhoGreekLetterAttributesModule {}
