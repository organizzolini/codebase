import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { LandReleaseModule } from "../land-commit/modules/land-release/land-release.module";
import { ReleaseGroupModule } from "../release-group/release-group.module";

import { SemanticReleaseModule } from "./modules/semantic-release/semantic-release.module";
import { TagCodebaseCommand } from "./tag-codebase.command";
import { TagCodebaseService } from "./tag-codebase.service";

/** Provides the command that versions and tags the codebase itself. */
@Module({
  controllers: [],
  exports: [TagCodebaseCommand, TagCodebaseService],
  imports: [
    LandReleaseModule,
    LoggerModule,
    ProcessesModule,
    ReleaseGroupModule,
    SemanticReleaseModule,
  ],
  providers: [TagCodebaseCommand, TagCodebaseService],
})
export class TagCodebaseModule {}
