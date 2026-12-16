import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MetricsTreeModule } from "./metrics-tree.module";
import { MetricsTreeService } from "./metrics-tree.service";

describe(MetricsTreeModule, () => {
  it("provides its service", () => {
    expectModuleProvides(MetricsTreeModule, MetricsTreeService);
  });

  it("exports its service", () => {
    expectModuleExports(MetricsTreeModule, MetricsTreeService);
  });
});
