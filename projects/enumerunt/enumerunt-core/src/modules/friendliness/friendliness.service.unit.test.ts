import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FriendlinessService } from "./friendliness.service";

describe(FriendlinessService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FriendlinessService);

    expect(instance).toBeInstanceOf(FriendlinessService);
  });
});
