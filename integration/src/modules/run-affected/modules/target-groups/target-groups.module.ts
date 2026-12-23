import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { TargetGroupsService } from "./target-groups.service";

/** Provides the service that names the checks behind a group target. */
@Module({
  controllers: [],
  exports: [TargetGroupsService],
  imports: [ProcessesModule],
  providers: [TargetGroupsService],
})
export class TargetGroupsModule {}
