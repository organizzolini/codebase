import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { AddressModule } from "../address/address.module";

import { EntriesService } from "./entries.service";

/**
 * Provides the rules deciding which callables root a call stack.
 */
@Module({
  controllers: [],
  exports: [EntriesService],
  imports: [AddressModule, LoggerModule],
  providers: [EntriesService],
})
export class EntriesModule {}
