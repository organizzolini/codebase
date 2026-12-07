import { AddressLookupModule } from "@callidescope/cli";
import { AddressReportModule } from "@callidescope/output";
import { GraphModule } from "@callidescope/trace";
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
