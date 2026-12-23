import { Module } from "@nestjs/common";

import { SyntaxModule } from "../../../../../syntax/syntax.module";
import { SnapshotsModule } from "../../../snapshots/snapshots.module";

import { ContentsService } from "./contents.service";

/**
 * Contents module: says what the code of a file, or of a declaration, is.
 */
@Module({
  controllers: [],
  exports: [ContentsService],
  imports: [SnapshotsModule, SyntaxModule],
  providers: [ContentsService],
})
export class ContentsModule {}
