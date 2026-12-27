import { Module } from "@nestjs/common";

import {
  FileMovesModule,
  ProjectMovesModule,
  SidesModule,
  SnapshotsModule,
} from "@codebase/processes";

import { ComparisonModule } from "../../comparison.module";

import { BranchComparisonService } from "./branch-comparison.service";

/**
 * Branch comparison module: what one ref's dependencies differ from another's in.
 */
@Module({
  controllers: [],
  exports: [BranchComparisonService],
  imports: [
    ComparisonModule,
    FileMovesModule,
    ProjectMovesModule,
    SidesModule,
    SnapshotsModule,
  ],
  providers: [BranchComparisonService],
})
export class BranchComparisonModule {}
