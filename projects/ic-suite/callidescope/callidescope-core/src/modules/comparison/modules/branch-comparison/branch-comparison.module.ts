import { Module } from "@nestjs/common";

import {
  ProjectMovesModule,
  SidesModule,
  SnapshotsModule,
} from "@codebase/processes";

import { ComparisonModule } from "../../comparison.module";
import { FileMovesModule } from "../file-moves/file-moves.module";

import { BranchComparisonService } from "./branch-comparison.service";

/**
 * Branch comparison module: compares the call stacks of two refs.
 */
@Module({
  controllers: [],
  exports: [BranchComparisonService],
  imports: [
    FileMovesModule,
    ComparisonModule,
    ProjectMovesModule,
    SidesModule,
    SnapshotsModule,
  ],
  providers: [BranchComparisonService],
})
export class BranchComparisonModule {}
