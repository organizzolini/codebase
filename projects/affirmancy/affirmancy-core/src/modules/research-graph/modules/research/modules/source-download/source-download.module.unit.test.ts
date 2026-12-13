import { describe, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SourceDownloadModule } from "./source-download.module";
import { SourceDownloadService } from "./source-download.service";

describe(SourceDownloadModule, () => {
  it("provides and exports the service", () => {
    expectModuleImports(SourceDownloadModule, LoggerModule);
    expectModuleProvides(SourceDownloadModule, SourceDownloadService);
    expectModuleExports(SourceDownloadModule, SourceDownloadService);
  });
});
