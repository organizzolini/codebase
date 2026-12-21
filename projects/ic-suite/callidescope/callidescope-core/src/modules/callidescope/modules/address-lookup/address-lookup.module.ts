import { ConfigurationModule } from "@callidescope/input";
import { AddressReportModule } from "@callidescope/output";
import { Module } from "@nestjs/common";

import { CallablesModule } from "../../../callables/callables.module";
import { GraphModule } from "../../../graph/graph.module";
import { CallidescopeModule } from "../../callidescope.module";

import { AddressLookupService } from "./address-lookup.service";

/**
 * NestJS module that wires `depth` and `breadth`'s shared address resolution.
 */
@Module({
  controllers: [],
  exports: [AddressLookupService],
  imports: [
    AddressReportModule,
    CallablesModule,
    CallidescopeModule,
    ConfigurationModule,
    GraphModule,
  ],
  providers: [AddressLookupService],
})
export class AddressLookupModule {}
