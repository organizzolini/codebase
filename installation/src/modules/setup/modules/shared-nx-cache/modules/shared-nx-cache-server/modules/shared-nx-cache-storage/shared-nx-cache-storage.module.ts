import { Module } from "@nestjs/common";

import { SharedNxCacheStorageService } from "./shared-nx-cache-storage.service";

/** Provides local filesystem storage and eviction for the shared Nx cache. */
@Module({
  controllers: [],
  exports: [SharedNxCacheStorageService],
  imports: [],
  providers: [SharedNxCacheStorageService],
})
export class SharedNxCacheStorageModule {}
