import { Module } from "@nestjs/common";

import { GreekLetterCharacteristicsModule } from "../../greek-letter-characteristics.module";

import { PhiGreekLetterCharacteristicsService } from "./phi-greek-letter-characteristics.service";
import { PsiGreekLetterCharacteristicsService } from "./psi-greek-letter-characteristics.service";

/**
 * Provides and exports PhiGreekLetterCharacteristicsService, PsiGreekLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    PhiGreekLetterCharacteristicsService,
    PsiGreekLetterCharacteristicsService,
  ],
  imports: [GreekLetterCharacteristicsModule],
  providers: [
    PhiGreekLetterCharacteristicsService,
    PsiGreekLetterCharacteristicsService,
  ],
})
export class PhiGreekLetterCharacteristicsModule {}
