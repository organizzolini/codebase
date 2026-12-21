import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SharedNxCacheServerModule } from "./modules/shared-nx-cache-server/shared-nx-cache-server.module";
import { SharedNxCacheCommand } from "./shared-nx-cache.command";

/**
 * Provides the command that serves a local Nx remote cache, shared by every
 * worktree on this machine.
 */
@Module({
  controllers: [],
  exports: [SharedNxCacheCommand],
  imports: [LoggerModule, SharedNxCacheServerModule],
  providers: [SharedNxCacheCommand],
})
export class SharedNxCacheModule {}
