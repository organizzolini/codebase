import { Module } from "@nestjs/common";

import { CallableAddressService } from "./callable-address.service";

/**
 * Provides the resolution of a human-typed callable address.
 */
@Module({
  controllers: [],
  exports: [CallableAddressService],
  imports: [],
  providers: [CallableAddressService],
})
export class CallableAddressModule {}
