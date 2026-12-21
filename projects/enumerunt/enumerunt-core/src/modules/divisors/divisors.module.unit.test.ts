import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DivisorsModule } from "./divisors.module";
import { DivisorsService } from "./divisors.service";

describe(DivisorsModule, () => {
  it("compiles with its service and resolves it", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(DivisorsService, {
      imports: [DivisorsModule],
    });

    expect(instance).toBeInstanceOf(DivisorsService);
  });
});
