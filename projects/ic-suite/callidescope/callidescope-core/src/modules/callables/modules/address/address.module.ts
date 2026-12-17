import { Module } from "@nestjs/common";

import { AddressService } from "./address.service";

/**
 * Provides the resolution of a human-typed callable address.
 */
@Module({
  controllers: [],
  exports: [AddressService],
  imports: [],
  providers: [AddressService],
})
export class AddressModule {}
