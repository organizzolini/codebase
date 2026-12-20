import { Module } from "@nestjs/common";

import { SignTransitsModule } from "../sign-transits/sign-transits.module";

import { IngressStaysService } from "./ingress-stays.service";

/**
 * NestJS module providing IngressStaysService. Exports {@link IngressStaysService}.
 */
@Module({
  controllers: [],
  exports: [IngressStaysService],
  imports: [SignTransitsModule],
  providers: [IngressStaysService],
})
export class IngressStaysModule {}
