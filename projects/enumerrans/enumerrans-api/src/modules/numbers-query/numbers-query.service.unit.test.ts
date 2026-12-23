import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersQueryService } from "./numbers-query.service";

describe(NumbersQueryService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersQueryService);

    expect(instance).toBeInstanceOf(NumbersQueryService);
  });
});
