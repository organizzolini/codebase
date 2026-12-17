import { Module } from "@nestjs/common";

import { GreekLetterCharacteristicsModule } from "../../greek-letter-characteristics.module";

import { DeltaGreekLetterCharacteristicsService } from "./delta-greek-letter-characteristics.service";
import { KappaGreekLetterCharacteristicsService } from "./kappa-greek-letter-characteristics.service";
import { LambdaGreekLetterCharacteristicsService } from "./lambda-greek-letter-characteristics.service";
import { OmegaGreekLetterCharacteristicsService } from "./omega-greek-letter-characteristics.service";

/**
 * Provides and exports DeltaGreekLetterCharacteristicsService, KappaGreekLetterCharacteristicsService, LambdaGreekLetterCharacteristicsService, OmegaGreekLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DeltaGreekLetterCharacteristicsService,
    KappaGreekLetterCharacteristicsService,
    LambdaGreekLetterCharacteristicsService,
    OmegaGreekLetterCharacteristicsService,
  ],
  imports: [GreekLetterCharacteristicsModule],
  providers: [
    DeltaGreekLetterCharacteristicsService,
    KappaGreekLetterCharacteristicsService,
    LambdaGreekLetterCharacteristicsService,
    OmegaGreekLetterCharacteristicsService,
  ],
})
export class DeltaGreekLetterCharacteristicsModule {}
