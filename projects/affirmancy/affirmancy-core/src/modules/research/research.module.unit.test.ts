import { describe, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SearxngModule } from "./modules/searxng/searxng.module";
import { SourceDownloadModule } from "./modules/source-download/source-download.module";
import { SourceExtractionModule } from "./modules/source-extraction/source-extraction.module";
import { ResearchModule } from "./research.module";
import { ResearchService } from "./research.service";

describe(ResearchModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(ResearchModule, ResearchService);
    expectModuleExports(ResearchModule, ResearchService);
  });

  it("imports the logger, the client, the downloader and the extractor", () => {
    expectModuleImports(
      ResearchModule,
      LoggerModule,
      SearxngModule,
      SourceDownloadModule,
      SourceExtractionModule,
    );
  });
});
