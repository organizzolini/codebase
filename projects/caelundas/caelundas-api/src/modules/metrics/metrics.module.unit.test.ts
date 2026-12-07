import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MetricsModule } from "./metrics.module";
import { MetricsResolver } from "./metrics.resolver";
import { MetricsService } from "./metrics.service";

describe(MetricsModule, () => {
  it("provides its resolver and service", () => {
    expectModuleProvides(MetricsModule, MetricsResolver, MetricsService);
  });

  it("exports its service", () => {
    expectModuleExports(MetricsModule, MetricsService);
  });
});
