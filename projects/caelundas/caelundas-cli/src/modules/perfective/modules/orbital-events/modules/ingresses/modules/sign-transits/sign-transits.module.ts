import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";

import { SignTransitsService } from "./sign-transits.service";

/**
 * NestJS module providing SignTransitsService. Exports {@link SignTransitsService}.
 */
@Module({
  controllers: [],
  exports: [SignTransitsService],
  imports: [BoundarySearchModule, EphemerisModule],
  providers: [SignTransitsService],
})
export class SignTransitsModule {}
