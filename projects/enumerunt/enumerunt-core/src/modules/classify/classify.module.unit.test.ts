import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClassifyModule } from "./classify.module";
import { ClassifyService } from "./classify.service";

describe(ClassifyModule, () => {
  it("compiles with its service and resolves it", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ClassifyService, {
      imports: [ClassifyModule],
    });

    expect(instance).toBeInstanceOf(ClassifyService);
  });
});
