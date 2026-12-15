import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClusterAffixSensesService } from "./cluster-affix-senses.service";
import { ClusterVectorsService } from "./modules/cluster-vectors/cluster-vectors.service";

describe(ClusterAffixSensesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ClusterAffixSensesService, {
      mocks: [ClusterVectorsService, DataSource],
    });

    expect(instance).toBeInstanceOf(ClusterAffixSensesService);
  });
});
