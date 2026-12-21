import { Module } from "@nestjs/common";

import { GreekLetterCharacteristicsModule } from "../../greek-letter-characteristics.module";

import { RhoGreekLetterCharacteristicsService } from "./rho-greek-letter-characteristics.service";
import { SigmaGreekLetterCharacteristicsService } from "./sigma-greek-letter-characteristics.service";

/**
 * Provides and exports RhoGreekLetterCharacteristicsService, SigmaGreekLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    RhoGreekLetterCharacteristicsService,
    SigmaGreekLetterCharacteristicsService,
  ],
  imports: [GreekLetterCharacteristicsModule],
  providers: [
    RhoGreekLetterCharacteristicsService,
    SigmaGreekLetterCharacteristicsService,
  ],
})
export class RhoGreekLetterCharacteristicsModule {}
