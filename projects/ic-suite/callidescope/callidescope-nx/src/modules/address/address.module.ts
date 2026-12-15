import { AddressLookupModule } from "@callidescope/cli";
import { GraphModule } from "@callidescope/core";
import { AddressReportModule } from "@callidescope/output";
import { Module } from "@nestjs/common";

import { AddressService } from "./address.service";

/** Provides the `depth` and `breadth` lookups the executors run. */
@Module({
  controllers: [],
  exports: [AddressService],
  imports: [AddressLookupModule, AddressReportModule, GraphModule],
  providers: [AddressService],
})
export class AddressModule {}
