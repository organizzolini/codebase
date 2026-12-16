import { describe, expect, it } from "vitest";

import { CheckpointerService, ThreadService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphRunsService } from "./graph-runs.service";

describe(GraphRunsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphRunsService, {
      mocks: [CheckpointerService, ThreadService],
    });

    expect(instance).toBeInstanceOf(GraphRunsService);
  });
});
