import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { ExportCoinagesModule } from "./export-coinages.module";
import { ExportCoinagesService } from "./export-coinages.service";

describe(ExportCoinagesModule, () => {
  it("exports the service", () => {
    expectModuleExports(ExportCoinagesModule, ExportCoinagesService);
  });
});
