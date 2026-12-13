import { Module } from "@nestjs/common";

import { ClassesModule } from "../../../../../classes/classes.module";
import { ExternalModule } from "../../../../../external/external.module";

import { SymbolResolutionService } from "./symbol-resolution.service";

/**
 * Provides the resolution of a call site to the callable it runs.
 */
@Module({
  controllers: [],
  exports: [SymbolResolutionService],
  imports: [ClassesModule, ExternalModule],
  providers: [SymbolResolutionService],
})
export class SymbolResolutionModule {}
