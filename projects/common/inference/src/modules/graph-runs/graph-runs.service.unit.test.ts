import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CheckpointerService } from "../checkpointer/checkpointer.service";
import { ThreadService } from "../thread/thread.service";

import { GraphRunsService } from "./graph-runs.service";

describe(GraphRunsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphRunsService, {
      mocks: [CheckpointerService, ThreadService],
    });

    expect(instance).toBeInstanceOf(GraphRunsService);
  });
});
