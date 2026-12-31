import { Module } from "@nestjs/common";

import { SignaturesModule } from "../../../../../../../signatures/signatures.module";

import { CallablePathsService } from "./callable-paths.service";
import { DocumentationModule } from "./modules/documentation/documentation.module";

/**
 * Provides the call-address stacks walked from a callable.
 */
@Module({
  controllers: [],
  exports: [CallablePathsService],
  imports: [DocumentationModule, SignaturesModule],
  providers: [CallablePathsService],
})
export class CallablePathsModule {}
