import { Module } from "@nestjs/common";

import { DeletionsModule, NxModule } from "@codebase/processes";

import { AffectedProjectsService } from "./affected-projects.service";

/** Provides the projects a workspace comparison covers. */
@Module({
  controllers: [],
  exports: [AffectedProjectsService],
  imports: [DeletionsModule, NxModule],
  providers: [AffectedProjectsService],
})
export class AffectedProjectsModule {}
