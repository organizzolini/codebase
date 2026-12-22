import { Module } from "@nestjs/common";
import { HttpRemoteCache } from "nx/src/native";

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
      useValue: ((): HttpRemoteCache =>
        new HttpRemoteCache()) satisfies RemoteCacheFactory,
    },
    ShareCacheHitsService,
  ],
})
export class ShareCacheHitsModule {}
