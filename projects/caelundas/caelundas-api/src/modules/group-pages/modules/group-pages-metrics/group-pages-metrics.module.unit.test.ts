import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GroupPagesMetricsModule } from "./group-pages-metrics.module";
import { GroupPagesMetricsService } from "./group-pages-metrics.service";

describe(GroupPagesMetricsModule, () => {
  it("provides and exports its service", () => {
    expectModuleProvides(GroupPagesMetricsModule, GroupPagesMetricsService);
    expectModuleExports(GroupPagesMetricsModule, GroupPagesMetricsService);
  });
});
