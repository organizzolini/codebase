import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EquationsResolver } from "./equations.resolver";
import { EquationsService } from "./equations.service";

describe(EquationsResolver, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EquationsResolver, {
      mocks: [EquationsService],
    });

    expect(instance).toBeInstanceOf(EquationsResolver);
  });

  it("answers the equation the service finds", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(EquationsResolver, {
      mocks: [EquationsService],
    });
    const equation = [{ parts: [{ attribute: "rows", text: "Rows" }] }];
    mock(EquationsService).findBySlug.mockResolvedValue(equation);

    await expect(instance.equation("snake")).resolves.toBe(equation);
    expect(mock(EquationsService).findBySlug).toHaveBeenCalledWith("snake");
  });
});
