import { ConfigurationModule } from "@callidescope/input";
import { ProjectReportsModule } from "@callidescope/output";
import { Module } from "@nestjs/common";

import { CallablesModule } from "../callables/callables.module";
import { ClassesModule } from "../classes/classes.module";
import { ProgramModule } from "../program/program.module";
import { TracedProjectsModule } from "../workspace/modules/traced-projects/traced-projects.module";
import { WorkspaceModule } from "../workspace/workspace.module";

import { CallidescopeService } from "./callidescope.service";
import { CallStacksModule } from "./modules/call-stacks/call-stacks.module";
import { EntriesModule } from "./modules/entries/entries.module";
import { GraphModule } from "./modules/graph/graph.module";
import { ReportBuilderModule } from "./modules/report-builder/report-builder.module";

/**
 * NestJS module that wires the run: from each project's tsconfig to findings.
 */
@Module({
  controllers: [],
  exports: [CallidescopeService],
  imports: [
    CallStacksModule,
    CallablesModule,
    ClassesModule,
    ConfigurationModule,
    EntriesModule,
    GraphModule,
    ProgramModule,
    ProjectReportsModule,
    ReportBuilderModule,
    TracedProjectsModule,
    WorkspaceModule,
  ],
  providers: [CallidescopeService],
})
export class CallidescopeModule {}
