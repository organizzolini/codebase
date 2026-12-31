import { ConfigurationModule } from "@callidescope/input";
import {
  OutputJsonModule,
  OutputMarkdownModule,
  ProjectReportsModule,
  ReportModule,
} from "@callidescope/output";

import { CallablesModule } from "../src/modules/callables/callables.module";
import { CallStacksModule } from "../src/modules/callidescope/modules/call-stacks/call-stacks.module";
import { EntriesModule } from "../src/modules/callidescope/modules/entries/entries.module";
import { PackageExportsModule } from "../src/modules/callidescope/modules/entries/modules/package-exports/package-exports.module";
import { GraphModule } from "../src/modules/callidescope/modules/graph/graph.module";
import { ReportBuilderModule } from "../src/modules/callidescope/modules/report-builder/report-builder.module";
import { ClassesModule } from "../src/modules/classes/classes.module";
import { ProgramModule } from "../src/modules/program/program.module";
import { SignaturesModule } from "../src/modules/signatures/signatures.module";
import { TracedProjectsModule } from "../src/modules/workspace/modules/traced-projects/traced-projects.module";
import { WorkspaceModule } from "../src/modules/workspace/workspace.module";

/** Every published analysis module, so tests need not restate dependencies. */
export const ANALYSIS_MODULES = [
  CallStacksModule,
  CallablesModule,
  ClassesModule,
  EntriesModule,
  GraphModule,
  PackageExportsModule,
  ProgramModule,
  SignaturesModule,
  WorkspaceModule,
];

/** Every module a run needs, so its services resolve with real collaborators. */
export const RUN_MODULES = [
  ...ANALYSIS_MODULES,
  ConfigurationModule,
  OutputJsonModule,
  OutputMarkdownModule,
  ProjectReportsModule,
  ReportBuilderModule,
  ReportModule,
  TracedProjectsModule,
];
