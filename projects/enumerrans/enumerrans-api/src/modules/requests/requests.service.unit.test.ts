import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RequestsService } from "./requests.service";

describe(RequestsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RequestsService);

    expect(instance).toBeInstanceOf(RequestsService);
  });
});
