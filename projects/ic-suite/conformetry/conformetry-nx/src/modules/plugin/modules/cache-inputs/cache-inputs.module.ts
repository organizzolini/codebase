import {
  InstanceDiscoveryModule,
  TemplateDiscoveryModule,
} from "@conformetry/core";
import { Module } from "@nestjs/common";

import {
  ConfigurationSourcesModule,
  TaskOutputsModule,
} from "@codebase/processes";

import { CacheInputsService } from "./cache-inputs.service";

/** Provides what Nx hashes before it reuses a validation. */
@Module({
  controllers: [],
  exports: [CacheInputsService],
  imports: [
    ConfigurationSourcesModule,
    InstanceDiscoveryModule,
    TaskOutputsModule,
    TemplateDiscoveryModule,
  ],
  providers: [CacheInputsService],
})
export class CacheInputsModule {}
