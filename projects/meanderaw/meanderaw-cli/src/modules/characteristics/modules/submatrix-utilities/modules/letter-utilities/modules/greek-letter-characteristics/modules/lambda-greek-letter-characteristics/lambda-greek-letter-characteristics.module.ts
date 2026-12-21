import { Module } from "@nestjs/common";

import { GreekLetterCharacteristicsModule } from "../../greek-letter-characteristics.module";

import { LambdaGreekLetterCharacteristicsService } from "./lambda-greek-letter-characteristics.service";
import { OmegaGreekLetterCharacteristicsService } from "./omega-greek-letter-characteristics.service";

/**
 * Provides and exports LambdaGreekLetterCharacteristicsService, OmegaGreekLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    LambdaGreekLetterCharacteristicsService,
    OmegaGreekLetterCharacteristicsService,
  ],
  imports: [GreekLetterCharacteristicsModule],
  providers: [
    LambdaGreekLetterCharacteristicsService,
    OmegaGreekLetterCharacteristicsService,
  ],
})
export class LambdaGreekLetterCharacteristicsModule {}
