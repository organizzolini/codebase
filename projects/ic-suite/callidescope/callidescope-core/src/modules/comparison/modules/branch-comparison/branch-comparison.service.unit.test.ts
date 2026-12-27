import { describe, expect, it } from "vitest";

import {
  ProjectMovesModule,
  SidesModule,
  SnapshotsModule,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonModule } from "../../comparison.module";
import { FileMovesModule } from "../file-moves/file-moves.module";

import { BranchComparisonService } from "./branch-comparison.service";

describe(BranchComparisonService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BranchComparisonService, {
      imports: [
        ComparisonModule,
        FileMovesModule,
        ProjectMovesModule,
        SidesModule,
        SnapshotsModule,
      ],
    });

    expect(instance).toBeInstanceOf(BranchComparisonService);
  });
});
