import {
  CallablesModule,
  ClassesModule,
  DocumentationModule,
  EdgesModule,
  EntriesModule,
  GraphModule,
  ProgramModule,
  ReportBuilderModule,
  SignaturesModule,
  TagsModule,
  WorkspaceModule,
} from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import {
  OutputJsonModule,
  OutputMarkdownModule,
  ProjectReportsModule,
  ReportModule,
} from "@callidescope/output";

/** Every analysis module, imported so service dependencies resolve in tests. */
export const ANALYSIS_MODULES = [
  CallablesModule,
  ConfigurationModule,
  DocumentationModule,
  EdgesModule,
  EntriesModule,
  GraphModule,
  ClassesModule,
  OutputJsonModule,
  OutputMarkdownModule,
  ProgramModule,
  ProjectReportsModule,
  ReportBuilderModule,
  ReportModule,
  SignaturesModule,
  TagsModule,
  WorkspaceModule,
];
