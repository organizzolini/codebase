import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { CallablesModule } from "../../../callables/callables.module";
import { CallidescopeModule } from "../../callidescope.module";

import { AddressLookupService } from "./address-lookup.service";

/**
 * NestJS module that wires `depth` and `breadth`'s shared address resolution.
 */
@Module({
  controllers: [],
  exports: [AddressLookupService],
  imports: [CallablesModule, CallidescopeModule, ConfigurationModule],
  providers: [AddressLookupService],
})
export class AddressLookupModule {}
