import { AddressLookupModule } from "@callidescope/core";
import { Module } from "@nestjs/common";

import { OptionsModule } from "../options/options.module";
import { ScopeModule } from "../scope/scope.module";

import { AddressService } from "./address.service";

/** Provides the `depth` and `breadth` lookups the executors run. */
@Module({
  controllers: [],
  exports: [AddressService],
  imports: [AddressLookupModule, OptionsModule, ScopeModule],
  providers: [AddressService],
})
export class AddressModule {}
