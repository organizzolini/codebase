import { ConfigurationModule } from "@callidescope/input";
import {
  OutputJsonModule,
  OutputMarkdownModule,
  ProjectReportsModule,
  ReportModule,
} from "@callidescope/output";

import { CallablesModule } from "../src/modules/callables/callables.module";
import { EntriesModule } from "../src/modules/callidescope/modules/entries/entries.module";
import { PackageExportsModule } from "../src/modules/callidescope/modules/entries/modules/package-exports/package-exports.module";
import { ReportBuilderModule } from "../src/modules/callidescope/modules/report-builder/report-builder.module";
import { ClassesModule } from "../src/modules/classes/classes.module";
import { GraphModule } from "../src/modules/graph/graph.module";
import { ProgramModule } from "../src/modules/program/program.module";
import { SignaturesModule } from "../src/modules/signatures/signatures.module";
import { WorkspaceModule } from "../src/modules/workspace/workspace.module";

/** Every published analysis module, so tests need not restate dependencies. */
export const ANALYSIS_MODULES = [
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
];
