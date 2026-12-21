import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SharedNxCacheRemoteService } from "./shared-nx-cache-remote.service";

/** Provides S3-compatible remote bucket read-through and write-through for the shared Nx cache. */
@Module({
  controllers: [],
  exports: [SharedNxCacheRemoteService],
  imports: [LoggerModule],
  providers: [SharedNxCacheRemoteService],
})
export class SharedNxCacheRemoteModule {}
