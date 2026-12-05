import { ConfigurationModule } from "@callidescope/configuration";
import {
  OutputJsonModule,
  OutputMarkdownModule,
  ProjectReportsModule,
  ReportModule,
} from "@callidescope/output";
import {
  CallablesModule,
  ClassesModule,
  DocumentationModule,
  EdgesModule,
  EntriesModule,
  GraphModule,
  ProgramModule,
  RenderMeasurementModule,
  RenderSitesModule,
  SignaturesModule,
  WorkspaceModule,
} from "@callidescope/trace";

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
  ReportModule,
  RenderMeasurementModule,
  RenderSitesModule,
  SignaturesModule,
  WorkspaceModule,
];
