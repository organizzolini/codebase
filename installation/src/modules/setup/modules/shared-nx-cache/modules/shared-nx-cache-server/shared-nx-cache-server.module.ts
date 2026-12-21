import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SharedNxCacheRemoteModule } from "./modules/shared-nx-cache-remote/shared-nx-cache-remote.module";
import { SharedNxCacheStorageModule } from "./modules/shared-nx-cache-storage/shared-nx-cache-storage.module";
import { SharedNxCacheServerService } from "./shared-nx-cache-server.service";

/** Provides the HTTP server behind the local Nx remote cache. */
@Module({
  controllers: [],
  exports: [SharedNxCacheServerService],
  imports: [
    LoggerModule,
    SharedNxCacheRemoteModule,
    SharedNxCacheStorageModule,
  ],
  providers: [SharedNxCacheServerService],
})
export class SharedNxCacheServerModule {}
