import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ResearchService } from "./research.service";

describe(ResearchService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ResearchService);

    expect(instance).toBeInstanceOf(ResearchService);
  });
});
