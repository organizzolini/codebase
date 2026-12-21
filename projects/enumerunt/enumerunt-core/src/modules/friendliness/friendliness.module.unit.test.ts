import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FriendlinessModule } from "./friendliness.module";
import { FriendlinessService } from "./friendliness.service";

describe(FriendlinessModule, () => {
  it("compiles with its service and resolves it", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(FriendlinessService, {
      imports: [FriendlinessModule],
    });

    expect(instance).toBeInstanceOf(FriendlinessService);
  });
});
