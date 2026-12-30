import {
  CallidescopeModule,
  RunModule,
  WorkspaceModule,
} from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { ReportModule } from "@callidescope/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { WorkspaceProjectModule } from "@codebase/processes";

import { OptionsModule } from "../options/options.module";
import { ProjectsModule } from "../projects/projects.module";

import { PublishModule } from "./modules/publish/publish.module";
import { ReportOutputsModule } from "./modules/report-outputs/report-outputs.module";
import { TargetsModule } from "./modules/targets/targets.module";
import { VerdictModule } from "./modules/verdict/verdict.module";
import { PluginService } from "./plugin.service";

/** Provides target inference and the trace the executor runs. */
@Module({
  controllers: [],
  exports: [PluginService],
  imports: [
    CallidescopeModule,
    ConfigurationModule,
    LoggerModule,
    OptionsModule,
    ProjectsModule,
    PublishModule,
    ReportModule,
    ReportOutputsModule,
    RunModule,
    TargetsModule,
    VerdictModule,
    WorkspaceModule,
    WorkspaceProjectModule,
  ],
  providers: [PluginService],
})
export class PluginModule {}
