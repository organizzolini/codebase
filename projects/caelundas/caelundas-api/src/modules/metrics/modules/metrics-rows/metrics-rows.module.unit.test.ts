import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MetricsRowsModule } from "./metrics-rows.module";
import { MetricsRowsService } from "./metrics-rows.service";

describe(MetricsRowsModule, () => {
  it("provides its service", () => {
    expectModuleProvides(MetricsRowsModule, MetricsRowsService);
  });

  it("exports its service", () => {
    expectModuleExports(MetricsRowsModule, MetricsRowsService);
  });
});
