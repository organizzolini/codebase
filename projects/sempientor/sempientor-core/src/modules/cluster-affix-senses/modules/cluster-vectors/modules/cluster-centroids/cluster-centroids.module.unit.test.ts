import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { ClusterCentroidsModule } from "./cluster-centroids.module";
import { ClusterCentroidsService } from "./cluster-centroids.service";

describe(ClusterCentroidsModule, () => {
  it("exports the service", () => {
    expectModuleExports(ClusterCentroidsModule, ClusterCentroidsService);
  });
});
