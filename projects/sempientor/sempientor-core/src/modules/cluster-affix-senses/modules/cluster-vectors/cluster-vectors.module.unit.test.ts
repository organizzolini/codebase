import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ClusterVectorsModule } from "./cluster-vectors.module";
import { ClusterVectorsService } from "./cluster-vectors.service";
import { ClusterCentroidsModule } from "./modules/cluster-centroids/cluster-centroids.module";

describe(ClusterVectorsModule, () => {
  it("imports its dependencies and exports the service", () => {
    expectModuleImports(ClusterVectorsModule, ClusterCentroidsModule);
    expectModuleExports(ClusterVectorsModule, ClusterVectorsService);
  });
});
