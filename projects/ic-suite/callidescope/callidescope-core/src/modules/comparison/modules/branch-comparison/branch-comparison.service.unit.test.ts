import { describe, expect, it } from "vitest";

import {
  ExecutionModule,
  LinksModule,
  SidesModule,
  SnapshotsModule,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonModule } from "../../comparison.module";

import { BranchComparisonService } from "./branch-comparison.service";

describe(BranchComparisonService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BranchComparisonService, {
      imports: [
        ComparisonModule,
        ExecutionModule,
        LinksModule,
        SidesModule,
        SnapshotsModule,
      ],
    });

    expect(instance).toBeInstanceOf(BranchComparisonService);
  });
});
