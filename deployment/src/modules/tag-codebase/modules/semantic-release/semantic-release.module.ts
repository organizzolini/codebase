import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { SemanticReleaseService } from "./semantic-release.service";

/** Provides the release of the codebase through semantic-release's API. */
@Module({
  controllers: [],
  exports: [SemanticReleaseService],
  imports: [ProcessesModule],
  providers: [SemanticReleaseService],
})
export class SemanticReleaseModule {}
