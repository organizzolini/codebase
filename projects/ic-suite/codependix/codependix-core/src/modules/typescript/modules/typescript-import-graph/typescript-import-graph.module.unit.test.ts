import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { TypescriptImportGraphModule } from "./typescript-import-graph.module";
import { TypescriptImportGraphService } from "./typescript-import-graph.service";

describe(TypescriptImportGraphModule, () => {
  it("exports and provides TypescriptImportGraphService", () => {
    expectModuleExports(
      TypescriptImportGraphModule,
      TypescriptImportGraphService,
    );
    expectModuleProvides(
      TypescriptImportGraphModule,
      TypescriptImportGraphService,
    );
  });
});
