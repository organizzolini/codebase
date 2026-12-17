import { Module } from "@nestjs/common";

import { GreekLetterCharacteristicsModule } from "../../greek-letter-characteristics.module";

import { PhiGreekLetterCharacteristicsService } from "./phi-greek-letter-characteristics.service";
import { PsiGreekLetterCharacteristicsService } from "./psi-greek-letter-characteristics.service";
import { RhoGreekLetterCharacteristicsService } from "./rho-greek-letter-characteristics.service";
import { SigmaGreekLetterCharacteristicsService } from "./sigma-greek-letter-characteristics.service";

/**
 * Provides and exports PhiGreekLetterCharacteristicsService, PsiGreekLetterCharacteristicsService, RhoGreekLetterCharacteristicsService, SigmaGreekLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    PhiGreekLetterCharacteristicsService,
    PsiGreekLetterCharacteristicsService,
    RhoGreekLetterCharacteristicsService,
    SigmaGreekLetterCharacteristicsService,
  ],
  imports: [GreekLetterCharacteristicsModule],
  providers: [
    PhiGreekLetterCharacteristicsService,
    PsiGreekLetterCharacteristicsService,
    RhoGreekLetterCharacteristicsService,
    SigmaGreekLetterCharacteristicsService,
  ],
})
export class PhiGreekLetterCharacteristicsModule {}
