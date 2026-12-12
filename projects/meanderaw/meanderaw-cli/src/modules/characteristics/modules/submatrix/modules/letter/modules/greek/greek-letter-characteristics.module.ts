import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../letter-utilities/letter-utilities.module";

import { DeltaGreekLetterCharacteristicsService } from "./modules/greek-delta-to-omega/delta-greek-letter-characteristics.service";
import { KappaGreekLetterCharacteristicsService } from "./modules/greek-delta-to-omega/kappa-greek-letter-characteristics.service";
import { LambdaGreekLetterCharacteristicsService } from "./modules/greek-delta-to-omega/lambda-greek-letter-characteristics.service";
import { OmegaGreekLetterCharacteristicsService } from "./modules/greek-delta-to-omega/omega-greek-letter-characteristics.service";
import { PhiGreekLetterCharacteristicsService } from "./modules/greek-phi-to-sigma/phi-greek-letter-characteristics.service";
import { PsiGreekLetterCharacteristicsService } from "./modules/greek-phi-to-sigma/psi-greek-letter-characteristics.service";
import { RhoGreekLetterCharacteristicsService } from "./modules/greek-phi-to-sigma/rho-greek-letter-characteristics.service";
import { SigmaGreekLetterCharacteristicsService } from "./modules/greek-phi-to-sigma/sigma-greek-letter-characteristics.service";

/**
 * Provides and exports every greek letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DeltaGreekLetterCharacteristicsService,
    KappaGreekLetterCharacteristicsService,
    LambdaGreekLetterCharacteristicsService,
    OmegaGreekLetterCharacteristicsService,
    PhiGreekLetterCharacteristicsService,
    PsiGreekLetterCharacteristicsService,
    RhoGreekLetterCharacteristicsService,
    SigmaGreekLetterCharacteristicsService,
  ],
  imports: [LetterUtilitiesModule],
  providers: [
    DeltaGreekLetterCharacteristicsService,
    KappaGreekLetterCharacteristicsService,
    LambdaGreekLetterCharacteristicsService,
    OmegaGreekLetterCharacteristicsService,
    PhiGreekLetterCharacteristicsService,
    PsiGreekLetterCharacteristicsService,
    RhoGreekLetterCharacteristicsService,
    SigmaGreekLetterCharacteristicsService,
  ],
})
export class GreekLetterCharacteristicsModule {}
