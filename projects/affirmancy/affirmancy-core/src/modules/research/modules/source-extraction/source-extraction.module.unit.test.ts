import { describe, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SourceExtractionModule } from "./source-extraction.module";
import { SourceExtractionService } from "./source-extraction.service";

describe(SourceExtractionModule, () => {
  it("provides the extractor and exports it by class", () => {
    expectModuleImports(SourceExtractionModule, LoggerModule);
    expectModuleProvides(SourceExtractionModule, SourceExtractionService);
    expectModuleExports(SourceExtractionModule, SourceExtractionService);
  });
});
