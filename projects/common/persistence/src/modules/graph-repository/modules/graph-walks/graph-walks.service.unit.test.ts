import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphWalksService } from "./graph-walks.service";

describe(GraphWalksService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphWalksService);

    expect(instance).toBeInstanceOf(GraphWalksService);
  });
});
