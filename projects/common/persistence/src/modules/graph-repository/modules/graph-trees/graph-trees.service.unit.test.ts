import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphWalksService } from "../graph-walks/graph-walks.service";

import { GraphTreesService } from "./graph-trees.service";

describe(GraphTreesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphTreesService, {
      mocks: [GraphWalksService],
    });

    expect(instance).toBeInstanceOf(GraphTreesService);
  });
});
