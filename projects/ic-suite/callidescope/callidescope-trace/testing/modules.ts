import { CallablesModule } from "../src/modules/callables/callables.module";
import { ClassesModule } from "../src/modules/classes/classes.module";
import { EntriesModule } from "../src/modules/entries/entries.module";
import { GraphModule } from "../src/modules/graph/graph.module";
import { DocumentationModule } from "../src/modules/graph/modules/callable-depth/modules/callable-paths/modules/documentation/documentation.module";
import { TagsModule } from "../src/modules/graph/modules/component-templates/modules/tags/tags.module";
import { EdgesModule } from "../src/modules/graph/modules/edges/edges.module";
import { ProgramModule } from "../src/modules/program/program.module";
import { SignaturesModule } from "../src/modules/signatures/signatures.module";
import { WorkspaceModule } from "../src/modules/workspace/workspace.module";

/** Every analysis module, so tests need not restate dependencies. */
export const ANALYSIS_MODULES = [
  CallablesModule,
  ClassesModule,
  DocumentationModule,
  EdgesModule,
  EntriesModule,
  GraphModule,
  ProgramModule,
  SignaturesModule,
  TagsModule,
  WorkspaceModule,
];
