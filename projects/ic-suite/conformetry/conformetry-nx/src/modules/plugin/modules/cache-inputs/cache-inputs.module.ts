import { Module } from "@nestjs/common";

import { ConfigurationSourcesModule } from "@codebase/processes";

import { CacheInputsService } from "./cache-inputs.service";

/** Provides what Nx hashes before it reuses a validation. */
@Module({
  controllers: [],
  exports: [CacheInputsService],
  imports: [ConfigurationSourcesModule],
  providers: [CacheInputsService],
})
export class CacheInputsModule {}
