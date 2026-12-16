import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import {
  buildTestingModule,
  expectModuleExports,
} from "@codebase/testing/nestjs";

import { ClusterAffixSensesModule } from "./cluster-affix-senses.module";
import { ClusterAffixSensesService } from "./cluster-affix-senses.service";

describe(ClusterAffixSensesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ClusterAffixSensesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ClusterAffixSensesService);
  });

  describe(ClusterAffixSensesModule, () => {
    it("exports the service", () => {
      expectModuleExports(ClusterAffixSensesModule, ClusterAffixSensesService);
    });
  });
});
