import { Module } from "@nestjs/common";

import { CallSitesService } from "./call-sites.service";

/**
 * Provides the discovery of call sites inside a callable.
 */
@Module({
  controllers: [],
  exports: [CallSitesService],
  imports: [],
  providers: [CallSitesService],
})
export class CallSitesModule {}
