import { Module } from "@nestjs/common";

import {
  ExecutionModule,
  LinksModule,
  SidesModule,
  SnapshotsModule,
} from "@codebase/processes";

import { ComparisonModule } from "../../comparison.module";

import { BranchComparisonService } from "./branch-comparison.service";

/**
 * Branch comparison module: compares the call stacks of two refs.
 */
@Module({
  controllers: [],
  exports: [BranchComparisonService],
  imports: [
    ComparisonModule,
    ExecutionModule,
    LinksModule,
    SidesModule,
    SnapshotsModule,
  ],
  providers: [BranchComparisonService],
})
export class BranchComparisonModule {}
