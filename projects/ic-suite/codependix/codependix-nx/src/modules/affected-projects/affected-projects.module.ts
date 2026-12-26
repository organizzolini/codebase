import { Module } from "@nestjs/common";

import { NxModule, SnapshotsModule } from "@codebase/processes";

import { AffectedProjectsService } from "./affected-projects.service";

/** Provides the projects a workspace comparison covers. */
@Module({
  controllers: [],
  exports: [AffectedProjectsService],
  imports: [NxModule, SnapshotsModule],
  providers: [AffectedProjectsService],
})
export class AffectedProjectsModule {}
