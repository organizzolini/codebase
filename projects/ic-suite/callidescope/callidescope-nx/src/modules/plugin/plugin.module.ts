import { CallidescopeModule, RunModule } from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { ReportModule } from "@callidescope/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ConfigurationInputsModule } from "@codebase/processes";

import { OptionsModule } from "../options/options.module";
import { ProjectsModule } from "../projects/projects.module";

import { InferredProjectsModule } from "./modules/inferred-projects/inferred-projects.module";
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
    ConfigurationInputsModule,
    ConfigurationModule,
    InferredProjectsModule,
    LoggerModule,
    OptionsModule,
    ProjectsModule,
    PublishModule,
    ReportModule,
    ReportOutputsModule,
    RunModule,
    TargetsModule,
    VerdictModule,
  ],
  providers: [PluginService],
})
export class PluginModule {}
