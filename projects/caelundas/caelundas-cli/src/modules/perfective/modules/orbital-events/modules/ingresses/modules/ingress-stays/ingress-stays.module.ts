import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { SignTransitsModule } from "../sign-transits/sign-transits.module";

import { IngressStaysService } from "./ingress-stays.service";

/**
 * NestJS module providing IngressStaysService. Exports {@link IngressStaysService}.
 */
@Module({
  controllers: [],
  exports: [IngressStaysService],
  imports: [EphemerisConstantsModule, SignTransitsModule],
  providers: [IngressStaysService],
})
export class IngressStaysModule {}
