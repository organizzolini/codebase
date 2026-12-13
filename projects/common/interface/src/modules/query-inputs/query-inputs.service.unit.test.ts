import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryInputsService } from "./query-inputs.service";

describe(QueryInputsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QueryInputsService);

    expect(instance).toBeInstanceOf(QueryInputsService);
  });
});
