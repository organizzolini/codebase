import { CallidescopeModule } from "@callidescope/cli";
import { ConfigurationModule } from "@callidescope/configuration";
import { ReportModule } from "@callidescope/output";
import { WorkspaceModule } from "@callidescope/trace";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { OptionsModule } from "../options/options.module";
import { ProjectsModule } from "../projects/projects.module";

import { RunConfigurationModule } from "./modules/run-configuration/run-configuration.module";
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
    RunConfigurationModule,
    VerdictModule,
    WorkspaceModule,
  ],
  providers: [PluginService],
})
export class PluginModule {}
