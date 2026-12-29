import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LinksService } from "./links.service";

describe(LinksService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LinksService);

    expect(instance).toBeInstanceOf(LinksService);
  });
});
