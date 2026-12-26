import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClusterAffixSensesService } from "./cluster-affix-senses.service";
import { CentroidsService } from "./modules/plan-clusters/modules/centroids/centroids.service";
import { PlanClustersService } from "./modules/plan-clusters/plan-clusters.service";

describe(ClusterAffixSensesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ClusterAffixSensesService, {
      mocks: [DataSource],
      providers: [PlanClustersService, CentroidsService],
    });

    expect(instance).toBeInstanceOf(ClusterAffixSensesService);
  });
});
