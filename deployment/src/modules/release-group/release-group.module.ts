import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { ReleaseGroupService } from "./release-group.service";

/** Provides the Nx release group and the npm lookups the release steps share. */
@Module({
  controllers: [],
  exports: [ReleaseGroupService],
  imports: [ProcessesModule],
  providers: [ReleaseGroupService],
})
export class ReleaseGroupModule {}
