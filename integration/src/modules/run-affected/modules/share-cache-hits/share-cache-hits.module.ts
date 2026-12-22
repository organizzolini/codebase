import { Module } from "@nestjs/common";

import { TaskDatabaseModule } from "../../../task-database/task-database.module";

import { REMOTE_CACHE_FACTORY } from "./share-cache-hits.constants";
import { ShareCacheHitsService } from "./share-cache-hits.service";

import type { RemoteCacheFactory } from "./share-cache-hits.types";

/** Provides the service that uploads a run's cache hits to the shared cache. */
@Module({
  controllers: [],
  exports: [ShareCacheHitsService],
  imports: [TaskDatabaseModule],
  providers: [
    {
      provide: REMOTE_CACHE_FACTORY,
      // Imported here, so no other command loads Nx's native binding.
      useValue: (async () => {
        const { HttpRemoteCache } = await import("nx/src/native");

        return new HttpRemoteCache();
      }) satisfies RemoteCacheFactory,
    },
    ShareCacheHitsService,
  ],
})
export class ShareCacheHitsModule {}
