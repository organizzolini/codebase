import { CallablesModule } from "../src/modules/callables/callables.module";
import { ClassesModule } from "../src/modules/classes/classes.module";
import { EntriesModule } from "../src/modules/entries/entries.module";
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
  ProgramModule,
  SignaturesModule,
  WorkspaceModule,
];
