import { Module } from "@nestjs/common";

import { FileChangesModule, NxModule } from "@codebase/processes";

import { AffectedProjectsService } from "./affected-projects.service";

/** Provides the projects a workspace comparison covers. */
@Module({
  controllers: [],
  exports: [AffectedProjectsService],
  imports: [FileChangesModule, NxModule],
  providers: [AffectedProjectsService],
})
export class AffectedProjectsModule {}
