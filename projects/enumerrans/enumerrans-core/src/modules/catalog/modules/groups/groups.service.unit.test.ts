import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GroupsService } from "./groups.service";

describe(GroupsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GroupsService);

    expect(instance).toBeInstanceOf(GroupsService);
  });
});
