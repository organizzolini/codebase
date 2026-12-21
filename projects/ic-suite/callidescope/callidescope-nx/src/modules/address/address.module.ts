import { AddressLookupModule } from "@callidescope/core";
import { Module } from "@nestjs/common";

import { AddressService } from "./address.service";

/** Provides the `depth` and `breadth` lookups the executors run. */
@Module({
  controllers: [],
  exports: [AddressService],
  imports: [AddressLookupModule],
  providers: [AddressService],
})
export class AddressModule {}
