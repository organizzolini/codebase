import {
  CallidescopeModule,
  RunModule,
  WorkspaceModule,
} from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { ReportModule } from "@callidescope/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { OptionsModule } from "../options/options.module";
import { ProjectsModule } from "../projects/projects.module";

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
    ReportModule,
    RunModule,
    VerdictModule,
    WorkspaceModule,
  ],
  providers: [PluginService],
})
export class PluginModule {}
