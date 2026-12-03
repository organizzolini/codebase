import { Test } from "@nestjs/testing";
import { describe, expect, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SOURCE_EXTRACTOR } from "./source-extraction.constants";
import { SourceExtractionModule } from "./source-extraction.module";
import { SourceExtractionService } from "./source-extraction.service";

describe(SourceExtractionModule, () => {
  it("provides the extractor and exports it under its token", () => {
    expectModuleImports(SourceExtractionModule, LoggerModule);
    expectModuleProvides(SourceExtractionModule, SourceExtractionService);
    expectModuleExports(
      SourceExtractionModule,
      SOURCE_EXTRACTOR,
      SourceExtractionService,
    );
  });

  it("resolves the token to the Readability extractor", async () => {
    const compiled = await Test.createTestingModule({
      imports: [SourceExtractionModule],
    }).compile();

    expect(compiled.get(SOURCE_EXTRACTOR)).toBeInstanceOf(
      SourceExtractionService,
    );
  });
});
