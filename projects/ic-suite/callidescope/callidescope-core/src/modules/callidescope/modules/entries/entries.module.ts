import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CallablesModule } from "../../../callables/callables.module";

import { EntriesService } from "./entries.service";
import { PackageExportsModule } from "./modules/package-exports/package-exports.module";

/**
 * Provides the rules deciding which callables root a call stack.
 */
@Module({
  controllers: [],
  exports: [EntriesService],
  imports: [CallablesModule, LoggerModule, PackageExportsModule],
  providers: [EntriesService],
})
export class EntriesModule {}
