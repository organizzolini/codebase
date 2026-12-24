import { Module } from "@nestjs/common";

import { GreekLetterAttributesModule } from "../../greek-letter-attributes.module";

import { PhiGreekLetterAttributesService } from "./phi-greek-letter-attributes.service";
import { PsiGreekLetterAttributesService } from "./psi-greek-letter-attributes.service";

/**
 * Provides and exports PhiGreekLetterAttributesService, PsiGreekLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [PhiGreekLetterAttributesService, PsiGreekLetterAttributesService],
  imports: [GreekLetterAttributesModule],
  providers: [PhiGreekLetterAttributesService, PsiGreekLetterAttributesService],
})
export class PhiGreekLetterAttributesModule {}
